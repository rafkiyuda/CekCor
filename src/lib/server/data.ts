import "server-only";
import { io } from "next/cache";
import { buildRumahView, type Pemeriksaan, type RumahView } from "@/lib/workflow";
import { getStore, type Store } from "./store";

export class NotConfiguredError extends Error {}

export function requireStore(): Store {
  const s = getStore();
  if (!s) throw new NotConfiguredError("Penyimpanan belum disiapkan.");
  return s;
}

export async function loadRumahViews(rumahIds?: string[]): Promise<RumahView[]> {
  const store = requireStore();
  const all = await store.listRumah();
  const rumah = rumahIds ? all.filter((r) => rumahIds.includes(r.id)) : all;
  const ids = rumah.map((r) => r.id);
  const [kolom, pemeriksaan] = await Promise.all([store.listKolom(ids), store.listPemeriksaan({ rumahIds: ids })]);
  return rumah.map((r) => buildRumahView(r, kolom, pemeriksaan));
}

export async function loadRumahView(
  by: { id: string } | { tokenTukang: string } | { tokenPemilik: string },
): Promise<{ view: RumahView; history: Pemeriksaan[] } | null> {
  const store = requireStore();
  const rumah =
    "id" in by
      ? await store.getRumah(by.id)
      : "tokenTukang" in by
        ? await store.getRumahByToken("tokenTukang", by.tokenTukang)
        : await store.getRumahByToken("tokenPemilik", by.tokenPemilik);
  if (!rumah) return null;
  const [kolom, history] = await Promise.all([
    store.listKolom([rumah.id]),
    store.listPemeriksaan({ rumahIds: [rumah.id] }),
  ]);
  return { view: buildRumahView(rumah, kolom, history), history };
}

export type QueueItem = { p: Pemeriksaan; rumah: RumahView; kolomLabel: string };

/** Antrean tenaga ahli: hanya pemeriksaan terbaru tiap kolom yang belum diputuskan, terlama dulu. */
export function queueFrom(views: RumahView[]): QueueItem[] {
  const items: QueueItem[] = [];
  for (const r of views) {
    for (const k of r.kolom) {
      if (k.state === "MENUNGGU_AHLI" && k.latest) items.push({ p: k.latest, rumah: r, kolomLabel: k.label });
    }
  }
  return items.sort((a, b) => a.p.createdAt.localeCompare(b.p.createdAt));
}

/** Waktu sekarang untuk menghitung lama tunggu; `io()` menjaga nilainya tetap per permintaan (Cache Components). */
export async function sekarang(): Promise<number> {
  await io();
  return Date.now();
}
