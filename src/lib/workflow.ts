import type { ColumnSize } from "./criteria";
import type { Extraction, Measurement, NormPoint, Overall, Report } from "./rules";

/** Tanda yang dipasang tukang di foto (koordinat 0–1000), untuk dilihat ulang tenaga ahli. */
export type Marks = {
  /** Titik sengkang, urut dari bawah ke atas. */
  sengkang: NormPoint[];
  sambungan: { a: NormPoint; b: NormPoint } | null;
  /** Garis skala (otomatis dari kartu atau kalibrasi manual). */
  skala: { a: NormPoint; b: NormPoint; cm: number } | null;
};

export type Rumah = {
  id: string;
  kode: string;
  namaPemilik: string;
  lokasi: string;
  program: string;
  ukuranKolom: ColumnSize;
  waPemilik: string | null;
  tokenTukang: string;
  tokenPemilik: string;
  createdAt: string;
};

export type Kolom = {
  id: string;
  rumahId: string;
  label: string;
  urutan: number;
};

export type Keputusan = "BOLEH_COR" | "PERBAIKAN";

export type Pemeriksaan = {
  id: string;
  kolomId: string;
  rumahId: string;
  fotoPath: string;
  fotoW: number;
  fotoH: number;
  extraction: Extraction;
  measurement: Measurement;
  marks: Marks;
  report: Report;
  statusSistem: Overall;
  keputusan: Keputusan | null;
  catatanAhli: string | null;
  ahliNama: string | null;
  diputuskanAt: string | null;
  createdAt: string;
};

export type KolomState = "BELUM" | "MENUNGGU_AHLI" | "BOLEH_COR" | "PERBAIKAN";

export const KOLOM_STATE_LABEL: Record<KolomState, string> = {
  BELUM: "Belum difoto",
  MENUNGGU_AHLI: "Menunggu tenaga ahli",
  BOLEH_COR: "Boleh dicor",
  PERBAIKAN: "Perlu perbaikan",
};

export const KEPUTUSAN_LABEL: Record<Keputusan, string> = {
  BOLEH_COR: "Boleh dicor",
  PERBAIKAN: "Perlu perbaikan",
};

/** Pemeriksaan terbaru menentukan keadaan kolom. */
export function kolomState(latest: Pemeriksaan | undefined): KolomState {
  if (!latest) return "BELUM";
  if (!latest.keputusan) return "MENUNGGU_AHLI";
  return latest.keputusan;
}

export type KolomView = Kolom & {
  state: KolomState;
  latest?: Pemeriksaan;
  /** Jumlah pemeriksaan sebelumnya yang diputuskan perlu perbaikan. */
  pernahDiperbaiki: number;
  jumlahFoto: number;
};

export type RumahView = Rumah & {
  kolom: KolomView[];
  hitung: Record<KolomState, number>;
};

export function buildRumahView(rumah: Rumah, kolom: Kolom[], pemeriksaan: Pemeriksaan[]): RumahView {
  const byKolom = new Map<string, Pemeriksaan[]>();
  for (const p of pemeriksaan) {
    if (p.rumahId !== rumah.id) continue;
    const list = byKolom.get(p.kolomId) ?? [];
    list.push(p);
    byKolom.set(p.kolomId, list);
  }
  const hitung: Record<KolomState, number> = { BELUM: 0, MENUNGGU_AHLI: 0, BOLEH_COR: 0, PERBAIKAN: 0 };
  const views = kolom
    .filter((k) => k.rumahId === rumah.id)
    .sort((a, b) => a.urutan - b.urutan)
    .map((k) => {
      const list = (byKolom.get(k.id) ?? []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      const latest = list[0];
      const state = kolomState(latest);
      hitung[state]++;
      return {
        ...k,
        state,
        latest,
        pernahDiperbaiki: list.slice(1).filter((p) => p.keputusan === "PERBAIKAN").length,
        jumlahFoto: list.length,
      };
    });
  return { ...rumah, kolom: views, hitung };
}

/** Teks laporan untuk pemilik (dikirim lewat WhatsApp oleh tim). */
export function ownerSummary(r: RumahView): string {
  const total = r.kolom.length;
  const ok = r.hitung.BOLEH_COR;
  if (total === 0) return "Belum ada kolom yang didaftarkan.";
  if (ok === total) return `${ok} dari ${total} kolom memenuhi kriteria pemeriksaan tulangan dan sudah dikonfirmasi tenaga ahli.`;
  const parts = [`${ok} dari ${total} kolom sudah dikonfirmasi boleh dicor`];
  if (r.hitung.PERBAIKAN) parts.push(`${r.hitung.PERBAIKAN} perlu perbaikan`);
  if (r.hitung.MENUNGGU_AHLI) parts.push(`${r.hitung.MENUNGGU_AHLI} menunggu tenaga ahli`);
  if (r.hitung.BELUM) parts.push(`${r.hitung.BELUM} belum difoto`);
  return parts.join(", ") + ".";
}

export const BATAS_PEMERIKSAAN =
  "Pemeriksaan ini hanya untuk tulangan kolom yang terlihat di foto, bukan penilaian keamanan bangunan secara keseluruhan.";

export const COLUMN_LABEL_MAX = 24;
