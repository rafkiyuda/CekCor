import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Keputusan, Kolom, Pemeriksaan, Rumah } from "@/lib/workflow";

export type NewRumah = Omit<Rumah, "id" | "createdAt">;
export type NewPemeriksaan = Omit<
  Pemeriksaan,
  "id" | "createdAt" | "fotoPath" | "keputusan" | "catatanAhli" | "ahliNama" | "diputuskanAt"
>;

export interface Store {
  kind: "supabase" | "lokal";
  listRumah(): Promise<Rumah[]>;
  getRumah(id: string): Promise<Rumah | null>;
  getRumahByToken(field: "tokenTukang" | "tokenPemilik", token: string): Promise<Rumah | null>;
  createRumah(r: NewRumah, labels: string[]): Promise<Rumah>;
  listKolom(rumahIds: string[]): Promise<Kolom[]>;
  listPemeriksaan(filter: { rumahIds?: string[]; pending?: boolean }): Promise<Pemeriksaan[]>;
  getPemeriksaan(id: string): Promise<Pemeriksaan | null>;
  insertPemeriksaan(p: NewPemeriksaan, foto: Buffer): Promise<Pemeriksaan>;
  decide(id: string, d: { keputusan: Keputusan; catatan: string | null; ahliNama: string }): Promise<boolean>;
  readFoto(fotoPath: string): Promise<Buffer | null>;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (s: string) => UUID_RE.test(s);

/* ------------------------------ Supabase ------------------------------ */

const BUCKET = "foto-kolom";

type RumahRow = {
  id: string;
  kode: string;
  nama_pemilik: string;
  lokasi: string;
  program: string;
  ukuran_kolom: number;
  wa_pemilik: string | null;
  token_tukang: string;
  token_pemilik: string;
  created_at: string;
};
type KolomRow = { id: string; rumah_id: string; label: string; urutan: number };
type PemeriksaanRow = {
  id: string;
  kolom_id: string;
  rumah_id: string;
  foto_path: string;
  foto_w: number;
  foto_h: number;
  extraction: Pemeriksaan["extraction"];
  measurement: Pemeriksaan["measurement"];
  marks: Pemeriksaan["marks"];
  report: Pemeriksaan["report"];
  status_sistem: Pemeriksaan["statusSistem"];
  keputusan: Keputusan | null;
  catatan_ahli: string | null;
  ahli_nama: string | null;
  diputuskan_at: string | null;
  created_at: string;
};

const rumahFromRow = (r: RumahRow): Rumah => ({
  id: r.id,
  kode: r.kode,
  namaPemilik: r.nama_pemilik,
  lokasi: r.lokasi,
  program: r.program,
  ukuranKolom: r.ukuran_kolom as Rumah["ukuranKolom"],
  waPemilik: r.wa_pemilik,
  tokenTukang: r.token_tukang,
  tokenPemilik: r.token_pemilik,
  createdAt: r.created_at,
});
const kolomFromRow = (k: KolomRow): Kolom => ({ id: k.id, rumahId: k.rumah_id, label: k.label, urutan: k.urutan });
const pemeriksaanFromRow = (p: PemeriksaanRow): Pemeriksaan => ({
  id: p.id,
  kolomId: p.kolom_id,
  rumahId: p.rumah_id,
  fotoPath: p.foto_path,
  fotoW: p.foto_w,
  fotoH: p.foto_h,
  extraction: p.extraction,
  measurement: p.measurement,
  marks: p.marks,
  report: p.report,
  statusSistem: p.status_sistem,
  keputusan: p.keputusan,
  catatanAhli: p.catatan_ahli,
  ahliNama: p.ahli_nama,
  diputuskanAt: p.diputuskan_at,
  createdAt: p.created_at,
});

function fail(what: string, error: { message: string } | null): never {
  console.error(`[store] ${what}:`, error?.message);
  throw new Error(`Gagal ${what}.`);
}

class SupabaseStore implements Store {
  kind = "supabase" as const;
  constructor(private db: SupabaseClient) {}

  async listRumah() {
    const { data, error } = await this.db.from("rumah").select("*").order("created_at", { ascending: false }).limit(500);
    if (error) fail("memuat daftar rumah", error);
    return (data as RumahRow[]).map(rumahFromRow);
  }
  async getRumah(id: string) {
    if (!isUuid(id)) return null;
    const { data, error } = await this.db.from("rumah").select("*").eq("id", id).maybeSingle();
    if (error) fail("memuat rumah", error);
    return data ? rumahFromRow(data as RumahRow) : null;
  }
  async getRumahByToken(field: "tokenTukang" | "tokenPemilik", token: string) {
    const col = field === "tokenTukang" ? "token_tukang" : "token_pemilik";
    const { data, error } = await this.db.from("rumah").select("*").eq(col, token).maybeSingle();
    if (error) fail("memuat rumah", error);
    return data ? rumahFromRow(data as RumahRow) : null;
  }
  async createRumah(r: NewRumah, labels: string[]) {
    const { data, error } = await this.db
      .from("rumah")
      .insert({
        kode: r.kode,
        nama_pemilik: r.namaPemilik,
        lokasi: r.lokasi,
        program: r.program,
        ukuran_kolom: r.ukuranKolom,
        wa_pemilik: r.waPemilik,
        token_tukang: r.tokenTukang,
        token_pemilik: r.tokenPemilik,
      })
      .select("*")
      .single();
    if (error) fail("menyimpan rumah", error);
    const rumah = rumahFromRow(data as RumahRow);
    const { error: e2 } = await this.db
      .from("kolom")
      .insert(labels.map((label, i) => ({ rumah_id: rumah.id, label, urutan: i + 1 })));
    if (e2) {
      await this.db.from("rumah").delete().eq("id", rumah.id);
      fail("menyimpan kolom", e2);
    }
    return rumah;
  }
  async listKolom(rumahIds: string[]) {
    if (rumahIds.length === 0) return [];
    const { data, error } = await this.db.from("kolom").select("*").in("rumah_id", rumahIds);
    if (error) fail("memuat kolom", error);
    return (data as KolomRow[]).map(kolomFromRow);
  }
  async listPemeriksaan(filter: { rumahIds?: string[]; pending?: boolean }) {
    let q = this.db.from("pemeriksaan").select("*").order("created_at", { ascending: false }).limit(2000);
    if (filter.rumahIds) {
      if (filter.rumahIds.length === 0) return [];
      q = q.in("rumah_id", filter.rumahIds);
    }
    if (filter.pending) q = q.is("keputusan", null);
    const { data, error } = await q;
    if (error) fail("memuat pemeriksaan", error);
    return (data as PemeriksaanRow[]).map(pemeriksaanFromRow);
  }
  async getPemeriksaan(id: string) {
    if (!isUuid(id)) return null;
    const { data, error } = await this.db.from("pemeriksaan").select("*").eq("id", id).maybeSingle();
    if (error) fail("memuat pemeriksaan", error);
    return data ? pemeriksaanFromRow(data as PemeriksaanRow) : null;
  }
  async insertPemeriksaan(p: NewPemeriksaan, foto: Buffer) {
    const id = randomUUID();
    const fotoPath = `${p.rumahId}/${p.kolomId}/${id}.jpg`;
    const up = await this.db.storage.from(BUCKET).upload(fotoPath, foto, { contentType: "image/jpeg", upsert: false });
    if (up.error) fail("mengunggah foto", up.error);
    const { data, error } = await this.db
      .from("pemeriksaan")
      .insert({
        id,
        kolom_id: p.kolomId,
        rumah_id: p.rumahId,
        foto_path: fotoPath,
        foto_w: p.fotoW,
        foto_h: p.fotoH,
        extraction: p.extraction,
        measurement: p.measurement,
        marks: p.marks,
        report: p.report,
        status_sistem: p.statusSistem,
      })
      .select("*")
      .single();
    if (error) {
      await this.db.storage.from(BUCKET).remove([fotoPath]);
      fail("menyimpan pemeriksaan", error);
    }
    return pemeriksaanFromRow(data as PemeriksaanRow);
  }
  async decide(id: string, d: { keputusan: Keputusan; catatan: string | null; ahliNama: string }) {
    if (!isUuid(id)) return false;
    const { data, error } = await this.db
      .from("pemeriksaan")
      .update({
        keputusan: d.keputusan,
        catatan_ahli: d.catatan,
        ahli_nama: d.ahliNama,
        diputuskan_at: new Date().toISOString(),
      })
      .eq("id", id)
      .is("keputusan", null)
      .select("id");
    if (error) fail("menyimpan keputusan", error);
    return (data?.length ?? 0) > 0;
  }
  async readFoto(fotoPath: string) {
    const { data, error } = await this.db.storage.from(BUCKET).download(fotoPath);
    if (error || !data) return null;
    return Buffer.from(await data.arrayBuffer());
  }
}

/* ------------------------- Lokal (untuk development) ------------------------- */

type LocalDb = { rumah: Rumah[]; kolom: Kolom[]; pemeriksaan: Pemeriksaan[] };

class LocalStore implements Store {
  kind = "lokal" as const;
  private dir = path.join(process.cwd(), ".data");
  private file = path.join(this.dir, "cekcor.json");
  private queue: Promise<unknown> = Promise.resolve();

  private async read(): Promise<LocalDb> {
    try {
      return JSON.parse(await fs.readFile(this.file, "utf8")) as LocalDb;
    } catch {
      return { rumah: [], kolom: [], pemeriksaan: [] };
    }
  }
  private write<T>(fn: (db: LocalDb) => T | Promise<T>): Promise<T> {
    const run = this.queue.then(async () => {
      const db = await this.read();
      const out = await fn(db);
      await fs.mkdir(this.dir, { recursive: true });
      await fs.writeFile(this.file, JSON.stringify(db, null, 2));
      return out;
    });
    this.queue = run.catch(() => undefined);
    return run;
  }

  async listRumah() {
    return (await this.read()).rumah.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  async getRumah(id: string) {
    return (await this.read()).rumah.find((r) => r.id === id) ?? null;
  }
  async getRumahByToken(field: "tokenTukang" | "tokenPemilik", token: string) {
    return (await this.read()).rumah.find((r) => r[field] === token) ?? null;
  }
  createRumah(r: NewRumah, labels: string[]) {
    return this.write((db) => {
      const rumah: Rumah = { ...r, id: randomUUID(), createdAt: new Date().toISOString() };
      db.rumah.push(rumah);
      labels.forEach((label, i) => db.kolom.push({ id: randomUUID(), rumahId: rumah.id, label, urutan: i + 1 }));
      return rumah;
    });
  }
  async listKolom(rumahIds: string[]) {
    return (await this.read()).kolom.filter((k) => rumahIds.includes(k.rumahId));
  }
  async listPemeriksaan(filter: { rumahIds?: string[]; pending?: boolean }) {
    return (await this.read()).pemeriksaan
      .filter((p) => (!filter.rumahIds || filter.rumahIds.includes(p.rumahId)) && (!filter.pending || !p.keputusan))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  async getPemeriksaan(id: string) {
    return (await this.read()).pemeriksaan.find((p) => p.id === id) ?? null;
  }
  async insertPemeriksaan(p: NewPemeriksaan, foto: Buffer) {
    const id = randomUUID();
    const fotoPath = `${id}.jpg`;
    await fs.mkdir(path.join(this.dir, "foto"), { recursive: true });
    await fs.writeFile(path.join(this.dir, "foto", fotoPath), foto);
    return this.write((db) => {
      const row: Pemeriksaan = {
        ...p,
        id,
        fotoPath,
        keputusan: null,
        catatanAhli: null,
        ahliNama: null,
        diputuskanAt: null,
        createdAt: new Date().toISOString(),
      };
      db.pemeriksaan.push(row);
      return row;
    });
  }
  decide(id: string, d: { keputusan: Keputusan; catatan: string | null; ahliNama: string }) {
    return this.write((db) => {
      const p = db.pemeriksaan.find((x) => x.id === id);
      if (!p || p.keputusan) return false;
      p.keputusan = d.keputusan;
      p.catatanAhli = d.catatan;
      p.ahliNama = d.ahliNama;
      p.diputuskanAt = new Date().toISOString();
      return true;
    });
  }
  async readFoto(fotoPath: string) {
    if (!/^[0-9a-f-]{36}\.jpg$/.test(fotoPath)) return null;
    try {
      return await fs.readFile(path.join(this.dir, "foto", fotoPath));
    } catch {
      return null;
    }
  }
}

/* ------------------------------ Pemilihan ------------------------------ */

let cached: Store | null | undefined;

/**
 * Supabase kalau variabelnya diisi. Tanpa Supabase, penyimpanan lokal hanya
 * dipakai di luar Vercel (development); di Vercel hasilnya null (belum disiapkan).
 */
export function getStore(): Store | null {
  if (cached !== undefined) return cached;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (url && key) {
    cached = new SupabaseStore(
      createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }),
    );
  } else if (!process.env.VERCEL) {
    cached = new LocalStore();
  } else {
    cached = null;
  }
  return cached;
}
