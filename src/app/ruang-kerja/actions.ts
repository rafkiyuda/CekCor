"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { randomToken, safeEqual, shortCode } from "@/lib/server/crypto";
import { authConfigured, endSession, requireSession, rolePassword, startSession, type Role } from "@/lib/server/session";
import { getStore } from "@/lib/server/store";

export type FormState = { error?: string; fields?: Record<string, string> } | undefined;

async function ip() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}

/* --------------------------------- Masuk --------------------------------- */

const loginSchema = z.object({
  role: z.enum(["tim", "ahli"]),
  nama: z.string().trim().min(2, "Isi nama minimal 2 huruf.").max(40),
  password: z.string().min(1, "Isi password.").max(200),
});

export async function masuk(_prev: FormState, form: FormData): Promise<FormState> {
  const fields = { role: String(form.get("role") ?? ""), nama: String(form.get("nama") ?? "") };
  if (!authConfigured()) return { error: "Login ruang kerja belum disiapkan di server ini.", fields };

  const limit = rateLimit(`masuk:${await ip()}`);
  if (!limit.ok) return { error: "Terlalu banyak percobaan. Coba lagi beberapa menit lagi.", fields };

  const parsed = loginSchema.safeParse({ ...fields, password: form.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid.", fields };

  const expected = rolePassword(parsed.data.role as Role);
  if (!expected || !safeEqual(parsed.data.password, expected)) {
    return { error: "Peran atau password salah.", fields };
  }
  await startSession(parsed.data.role, parsed.data.nama);
  redirect("/ruang-kerja");
}

export async function keluar() {
  await endSession();
  redirect("/ruang-kerja/masuk");
}

/* ------------------------------- Rumah baru ------------------------------- */

const rumahSchema = z.object({
  namaPemilik: z.string().trim().min(2, "Isi nama pemilik (mis. Bu Siti).").max(60),
  lokasi: z.string().trim().max(80),
  program: z.string().trim().max(40),
  ukuranKolom: z.coerce.number().refine((n) => n === 12 || n === 15 || n === 20, "Pilih ukuran kolom."),
  jumlahKolom: z.coerce.number().int().min(1, "Minimal 1 kolom.").max(30, "Maksimal 30 kolom."),
  waPemilik: z.string().trim().max(20),
});

/** 08xx / +62xx / 62xx → 62xx. Kosong boleh. */
function normalizeWa(v: string): string | null | "invalid" {
  const digits = v.replace(/[\s\-().+]/g, "");
  if (!digits) return null;
  const n = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  return /^62\d{8,13}$/.test(n) ? n : "invalid";
}

export async function buatRumah(_prev: FormState, form: FormData): Promise<FormState> {
  await requireSession(["tim"]);
  const store = getStore();
  const fields = Object.fromEntries(
    ["namaPemilik", "lokasi", "program", "ukuranKolom", "jumlahKolom", "waPemilik"].map((k) => [k, String(form.get(k) ?? "")]),
  );
  if (!store) return { error: "Penyimpanan belum disiapkan.", fields };

  const parsed = rumahSchema.safeParse(fields);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid.", fields };
  const wa = normalizeWa(parsed.data.waPemilik);
  if (wa === "invalid") return { error: "Nomor WhatsApp tidak valid. Contoh: 0812 3456 7890.", fields };

  const labels = Array.from({ length: parsed.data.jumlahKolom }, (_, i) => `K${i + 1}`);
  let id: string;
  try {
    const rumah = await store.createRumah(
      {
        kode: shortCode(),
        namaPemilik: parsed.data.namaPemilik,
        lokasi: parsed.data.lokasi,
        program: parsed.data.program,
        ukuranKolom: parsed.data.ukuranKolom as 12 | 15 | 20,
        waPemilik: wa,
        tokenTukang: randomToken(),
        tokenPemilik: randomToken(),
      },
      labels,
    );
    id = rumah.id;
  } catch {
    return { error: "Gagal menyimpan rumah. Coba lagi.", fields };
  }
  revalidatePath("/ruang-kerja");
  redirect(`/ruang-kerja/rumah/${id}`);
}

/* ---------------------------- Keputusan ahli ---------------------------- */

const putusSchema = z
  .object({
    id: z.string().min(1).max(64),
    keputusan: z.enum(["BOLEH_COR", "PERBAIKAN"], { message: "Pilih keputusan." }),
    catatan: z.string().trim().max(500, "Catatan maksimal 500 huruf."),
  })
  .refine((d) => d.keputusan === "BOLEH_COR" || d.catatan.length >= 5, {
    message: "Tulis apa yang perlu diperbaiki, supaya tukang tahu.",
  });

export async function putuskan(_prev: FormState, form: FormData): Promise<FormState> {
  const session = await requireSession(["ahli"]);
  const store = getStore();
  const fields = {
    id: String(form.get("id") ?? ""),
    keputusan: String(form.get("keputusan") ?? ""),
    catatan: String(form.get("catatan") ?? ""),
  };
  if (!store) return { error: "Penyimpanan belum disiapkan.", fields };
  const parsed = putusSchema.safeParse(fields);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Data tidak valid.", fields };

  const ok = await store.decide(parsed.data.id, {
    keputusan: parsed.data.keputusan,
    catatan: parsed.data.catatan || null,
    ahliNama: session.nama,
  });
  if (!ok) return { error: "Pemeriksaan ini sudah diputuskan atau tidak ditemukan.", fields };
  revalidatePath("/ruang-kerja");
  redirect("/ruang-kerja?diputuskan=1#antrean");
}
