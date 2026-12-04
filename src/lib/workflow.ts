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

/**
 * Tenaga ahli opsional kalau hasil sistem jelas:
 * - semua cek terlihat dan memenuhi  -> boleh dicor tanpa menunggu ahli;
 * - ada yang jelas di luar batas      -> perbaikan, tukang langsung dapat catatan sistem;
 * - zona ragu atau ada yang tak terlihat -> wajib dikonfirmasi tenaga ahli.
 * Ahli tetap boleh meninjau dan mengubah hasil otomatis selama belum diputuskan.
 */
export function statusOtomatis(p: Pemeriksaan): Keputusan | null {
  if (p.statusSistem === "PERBAIKAN") return "PERBAIKAN";
  if (p.statusSistem === "MEMENUHI" && p.report.checks.every((c) => c.status === "MEMENUHI")) return "BOLEH_COR";
  return null;
}

/** Pemeriksaan terbaru menentukan keadaan kolom. */
export function kolomState(latest: Pemeriksaan | undefined): KolomState {
  if (!latest) return "BELUM";
  if (latest.keputusan) return latest.keputusan;
  return statusOtomatis(latest) ?? "MENUNGGU_AHLI";
}

/** Hasil diputuskan sistem (belum/tidak ditinjau tenaga ahli). */
export function diputuskanSistem(p: Pemeriksaan | undefined): boolean {
  return Boolean(p && !p.keputusan && statusOtomatis(p));
}

/** Catatan perbaikan dari sistem untuk tukang, kalau ahli belum memberi catatan. */
export function catatanSistem(p: Pemeriksaan): string | null {
  if (p.keputusan || statusOtomatis(p) !== "PERBAIKAN") return null;
  const salah = p.report.checks.filter((c) => c.status === "PERBAIKAN");
  return salah.map((c) => `${c.title}: ${c.advice}`).join(" ").slice(0, 400) || p.report.summary;
}

export type KolomView = Kolom & {
  state: KolomState;
  /** Status dari sistem tanpa konfirmasi tenaga ahli. */
  otomatis: boolean;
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
        otomatis: diputuskanSistem(latest),
        latest,
        pernahDiperbaiki: list.slice(1).filter((p) => kolomState(p) === "PERBAIKAN").length,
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
  const olehAhli = r.kolom.filter((k) => k.state === "BOLEH_COR" && !k.otomatis).length;
  const ahliTeks = olehAhli ? ` (${olehAhli} di antaranya dikonfirmasi tenaga ahli)` : "";
  if (ok === total) return `${ok} dari ${total} kolom memenuhi kriteria pemeriksaan tulangan${ahliTeks}.`;
  const parts = [`${ok} dari ${total} kolom boleh dicor${ahliTeks}`];
  if (r.hitung.PERBAIKAN) parts.push(`${r.hitung.PERBAIKAN} perlu perbaikan`);
  if (r.hitung.MENUNGGU_AHLI) parts.push(`${r.hitung.MENUNGGU_AHLI} menunggu tenaga ahli`);
  if (r.hitung.BELUM) parts.push(`${r.hitung.BELUM} belum difoto`);
  return parts.join(", ") + ".";
}

export const BATAS_PEMERIKSAAN =
  "Pemeriksaan ini hanya untuk tulangan kolom yang terlihat di foto, bukan penilaian keamanan bangunan secara keseluruhan.";

export const COLUMN_LABEL_MAX = 24;

// ---------------------------------------------------------------------------
// Tindak lanjut: tahap per rumah dan peringatan macet (dihitung dari data yang ada).
// ---------------------------------------------------------------------------

/** Batas waktu (jam) sebelum sebuah item dianggap macet. */
export const BATAS_MACET_JAM = {
  /** Foto sudah dikirim, belum diputuskan tenaga ahli. */
  menungguAhli: 24,
  /** Ahli minta perbaikan, tukang belum mengirim foto ulang. */
  perbaikan: 72,
  /** Rumah sudah didaftarkan, belum ada satu pun foto. */
  belumFoto: 72,
} as const;

export type MacetJenis = "MENUNGGU_AHLI" | "PERBAIKAN" | "BELUM_FOTO";

export type Macet = {
  jenis: MacetJenis;
  rumahId: string;
  namaPemilik: string;
  kode: string;
  kolomLabel: string | null;
  pemeriksaanId: string | null;
  sejak: string;
  jam: number;
};

const JAM = 3_600_000;

export function lamaTeks(jam: number): string {
  if (jam < 48) return `${Math.max(1, Math.floor(jam))} jam`;
  return `${Math.floor(jam / 24)} hari`;
}

export function macetTeks(m: Macet): string {
  const lama = lamaTeks(m.jam);
  if (m.jenis === "MENUNGGU_AHLI") return `Kolom ${m.kolomLabel} menunggu tenaga ahli ${lama}`;
  if (m.jenis === "PERBAIKAN") return `Kolom ${m.kolomLabel} belum difoto ulang ${lama} setelah diminta perbaikan`;
  return `Belum ada foto ${lama} sejak rumah didaftarkan`;
}

/** Item yang melewati batas waktu di satu rumah, paling lama dulu. */
export function macetRumah(r: RumahView, now: number): Macet[] {
  const out: Macet[] = [];
  const base = { rumahId: r.id, namaPemilik: r.namaPemilik, kode: r.kode };
  for (const k of r.kolom) {
    const p = k.latest;
    if (!p) continue;
    if (k.state === "MENUNGGU_AHLI") {
      const jam = (now - Date.parse(p.createdAt)) / JAM;
      if (jam >= BATAS_MACET_JAM.menungguAhli)
        out.push({ ...base, jenis: "MENUNGGU_AHLI", kolomLabel: k.label, pemeriksaanId: p.id, sejak: p.createdAt, jam });
    } else if (k.state === "PERBAIKAN") {
      const sejak = p.diputuskanAt ?? p.createdAt;
      const jam = (now - Date.parse(sejak)) / JAM;
      if (jam >= BATAS_MACET_JAM.perbaikan)
        out.push({ ...base, jenis: "PERBAIKAN", kolomLabel: k.label, pemeriksaanId: p.id, sejak, jam });
    }
  }
  if (r.kolom.length > 0 && r.hitung.BELUM === r.kolom.length) {
    const jam = (now - Date.parse(r.createdAt)) / JAM;
    if (jam >= BATAS_MACET_JAM.belumFoto)
      out.push({ ...base, jenis: "BELUM_FOTO", kolomLabel: null, pemeriksaanId: null, sejak: r.createdAt, jam });
  }
  return out.sort((a, b) => b.jam - a.jam);
}

export function macetSemua(views: RumahView[], now: number): Macet[] {
  return views.flatMap((r) => macetRumah(r, now)).sort((a, b) => b.jam - a.jam);
}

export type Tahap = {
  key: "FOTO" | "AHLI" | "COR" | "LAPORAN";
  label: string;
  done: number;
  total: number;
  selesai: boolean;
  keterangan: string;
};

/** Empat tahap pemeriksaan satu rumah, dari foto sampai laporan pemilik. */
export function tahapRumah(r: RumahView): Tahap[] {
  const n = r.kolom.length;
  const difoto = n - r.hitung.BELUM;
  const diputuskan = r.hitung.BOLEH_COR + r.hitung.PERBAIKAN;
  const boleh = r.hitung.BOLEH_COR;
  const semua = (x: number) => n > 0 && x === n;
  return [
    { key: "FOTO", label: "Kolom difoto", done: difoto, total: n, selesai: semua(difoto), keterangan: `${difoto}/${n} kolom` },
    { key: "AHLI", label: "Dinilai sistem / ahli", done: diputuskan, total: n, selesai: semua(diputuskan), keterangan: `${diputuskan}/${n} kolom` },
    { key: "COR", label: "Boleh dicor", done: boleh, total: n, selesai: semua(boleh), keterangan: `${boleh}/${n} kolom` },
    {
      key: "LAPORAN",
      label: "Laporan ke pemilik",
      done: semua(boleh) ? 1 : 0,
      total: 1,
      selesai: semua(boleh),
      keterangan: semua(boleh) ? "Siap dikirim" : "Setelah semua kolom boleh dicor",
    },
  ];
}
