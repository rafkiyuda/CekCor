import { z } from "zod";
import {
  CRITERIA,
  LAP_TOLERANCE_CM,
  MEASUREMENT_UNCERTAINTY,
  stirrupSpacingTolerance,
  type ColumnSize,
} from "./criteria";

/**
 * Hasil baca foto. AI hanya MENGUKUR; penilaian lolos/gagal dilakukan oleh
 * fungsi `evaluate` di bawah dengan aturan tetap, agar hasilnya bisa diaudit.
 */
const confidence = z.enum(["tinggi", "sedang", "rendah"]);

export const extractionSchema = z.object({
  foto: z.object({
    tulanganKolom: z.boolean(),
    layak: z.boolean(),
    masalah: z.array(z.string()).transform((a) => a.slice(0, 6).map((m) => m.slice(0, 160))),
    jenisAcuan: z.enum(["kartu_ukur", "meteran", "benda_lain", "tidak_ada"]),
  }),
  besiUtama: z.object({
    jumlah: z.number().int().min(0).max(40).nullable(),
    diameterMm: z.number().min(0).max(40).nullable(),
    yakin: confidence,
  }),
  sengkang: z.object({
    diameterMm: z.number().min(0).max(40).nullable(),
    jarakCm: z.array(z.number().min(0).max(200)).transform((a) => a.slice(0, 30)),
    yakin: confidence,
    ujungRapat: z.enum(["ya", "tidak", "tidak_terlihat"]),
  }),
  kait: z.object({
    sudut: z.enum(["135", "90", "tidak_terlihat"]),
    yakin: confidence,
  }),
  sambungan: z.object({
    terlihat: z.boolean(),
    panjangCm: z.number().min(0).max(300).nullable(),
    diUjungKolom: z.boolean().nullable(),
    yakin: confidence,
  }),
  catatan: z.string().transform((c) => c.slice(0, 400)),
});

export type Extraction = z.infer<typeof extractionSchema>;

export type Status = "MEMENUHI" | "CEK_AHLI" | "PERBAIKAN" | "TIDAK_DINILAI";

export const STATUS_LABEL: Record<Status, string> = {
  MEMENUHI: "Memenuhi kriteria pemeriksaan",
  CEK_AHLI: "Perlu cek ahli",
  PERBAIKAN: "Perlu perbaikan",
  TIDAK_DINILAI: "Tidak terlihat di foto",
};

export type CheckResult = {
  id: string;
  title: string;
  measured: string;
  limit: string;
  status: Status;
  advice: string;
};

export type Overall = "MEMENUHI" | "CEK_AHLI" | "PERBAIKAN" | "FOTO_ULANG";

export const OVERALL_LABEL: Record<Overall, string> = {
  MEMENUHI: "Memenuhi kriteria pemeriksaan",
  CEK_AHLI: "Perlu cek ahli",
  PERBAIKAN: "Perlu perbaikan",
  FOTO_ULANG: "Foto perlu diulang",
};

export type Report = {
  overall: Overall;
  summary: string;
  checks: CheckResult[];
  recommendations: string[];
  photoIssues: string[];
  aiNote: string;
  columnSize: ColumnSize;
};

const fmt = (n: number, digits = 1) =>
  n.toLocaleString("id-ID", { minimumFractionDigits: 0, maximumFractionDigits: digits });

/** Batas maksimal (mis. jarak sengkang): x + U ≤ B lolos, x − U > B gagal. */
function maxRule(x: number, limit: number, u: number): Status {
  if (x + u <= limit) return "MEMENUHI";
  if (x - u > limit) return "PERBAIKAN";
  return "CEK_AHLI";
}

/** Batas minimal (mis. panjang sambungan): x − U ≥ B lolos, x + U < B gagal. */
function minRule(x: number, limit: number, u: number): Status {
  if (x - u >= limit) return "MEMENUHI";
  if (x + u < limit) return "PERBAIKAN";
  return "CEK_AHLI";
}

export function evaluate(ex: Extraction, columnSize: ColumnSize = 15): Report {
  const photoIssues = [...ex.foto.masalah];
  if (!ex.foto.tulanganKolom) {
    return {
      overall: "FOTO_ULANG",
      summary: "Foto ini tidak terlihat seperti tulangan kolom sebelum dicor.",
      checks: [],
      recommendations: [
        "Foto rangkaian besi kolom yang sudah berdiri, sebelum bekisting ditutup dan sebelum dicor.",
      ],
      photoIssues,
      aiNote: ex.catatan,
      columnSize,
    };
  }
  if (ex.foto.jenisAcuan === "tidak_ada" || ex.foto.jenisAcuan === "benda_lain") {
    photoIssues.push(
      ex.foto.jenisAcuan === "tidak_ada"
        ? "Tidak ada kartu ukur atau meteran di foto, jadi ukuran tidak bisa dihitung."
        : "Acuan ukur bukan kartu ukur atau meteran, jadi ukuran tidak bisa dipastikan.",
    );
  }
  const cannotMeasure =
    !ex.foto.layak || ex.foto.jenisAcuan === "tidak_ada" || ex.foto.jenisAcuan === "benda_lain";
  if (cannotMeasure) {
    return {
      overall: "FOTO_ULANG",
      summary: "Foto belum bisa dipakai untuk mengukur. Ulangi foto dengan panduan di bawah.",
      checks: [],
      recommendations: [
        "Tempelkan kartu ukur CekCor atau meteran lurus di samping besi, sejajar besi utama.",
        "Foto tegak lurus dari jarak 1–1,5 m; kolom terlihat utuh dari bawah sampai minimal 1 m.",
        "Pastikan cukup terang dan tidak buram.",
      ],
      photoIssues,
      aiNote: ex.catatan,
      columnSize,
    };
  }

  const checks: CheckResult[] = [];
  const low = (c: z.infer<typeof confidence>) => c === "rendah";

  // 1. Jumlah besi utama (tanpa toleransi).
  {
    const n = ex.besiUtama.jumlah;
    let status: Status;
    if (n === null || low(ex.besiUtama.yakin)) status = n === null ? "TIDAK_DINILAI" : "CEK_AHLI";
    else status = n >= CRITERIA.minMainBars ? "MEMENUHI" : "PERBAIKAN";
    checks.push({
      id: "jumlah-besi",
      title: "Jumlah besi utama",
      measured: n === null ? "Tidak terhitung" : `${n} batang`,
      limit: `Minimal ${CRITERIA.minMainBars} batang`,
      status,
      advice:
        status === "PERBAIKAN"
          ? `Tambah besi utama sampai minimal ${CRITERIA.minMainBars} batang, satu di tiap sudut sengkang.`
          : status === "MEMENUHI"
            ? "Jumlah besi utama sesuai."
            : "Jumlah besi belum pasti dari foto. Minta fasilitator atau tukang senior menghitung langsung.",
    });
  }

  // 2. Diameter besi utama (kategori, tanpa toleransi).
  {
    const d = ex.besiUtama.diameterMm;
    let status: Status;
    if (d === null) status = "TIDAK_DINILAI";
    else if (ex.besiUtama.yakin !== "tinggi") status = "CEK_AHLI";
    else status = d >= CRITERIA.minMainBarDiameterMm ? "MEMENUHI" : "PERBAIKAN";
    checks.push({
      id: "diameter-besi",
      title: "Diameter besi utama",
      measured: d === null ? "Tidak terbaca" : `± ${fmt(d, 0)} mm`,
      limit: `Minimal ${CRITERIA.minMainBarDiameterMm} mm`,
      status,
      advice:
        status === "PERBAIKAN"
          ? `Ganti besi utama dengan diameter minimal ${CRITERIA.minMainBarDiameterMm} mm (D10 atau D12).`
          : status === "MEMENUHI"
            ? "Diameter besi utama sesuai."
            : "Diameter sulit dipastikan dari foto. Cek label besi atau ukur dengan jangka sorong.",
    });
  }

  // 3. Diameter sengkang (kategori, tanpa toleransi).
  {
    const d = ex.sengkang.diameterMm;
    let status: Status;
    if (d === null) status = "TIDAK_DINILAI";
    else if (ex.sengkang.yakin !== "tinggi") status = "CEK_AHLI";
    else status = d >= CRITERIA.minStirrupDiameterMm ? "MEMENUHI" : "PERBAIKAN";
    checks.push({
      id: "diameter-sengkang",
      title: "Diameter sengkang",
      measured: d === null ? "Tidak terbaca" : `± ${fmt(d, 0)} mm`,
      limit: `Minimal ${CRITERIA.minStirrupDiameterMm} mm`,
      status,
      advice:
        status === "PERBAIKAN"
          ? `Pakai besi sengkang minimal ${CRITERIA.minStirrupDiameterMm} mm.`
          : status === "MEMENUHI"
            ? "Diameter sengkang sesuai."
            : "Diameter sengkang sulit dipastikan dari foto. Cek label besi atau ukur langsung.",
    });
  }

  // 4. Jarak sengkang (batas maksimal + toleransi konstruksi + error ukur).
  {
    const spacings = ex.sengkang.jarakCm.filter((s) => s > 0);
    const t = stirrupSpacingTolerance(columnSize);
    const limit = CRITERIA.maxStirrupSpacingCm + t;
    const u = MEASUREMENT_UNCERTAINTY.stirrupSpacingCm;
    let status: Status;
    let measured = "Tidak terukur";
    if (spacings.length === 0) status = "TIDAK_DINILAI";
    else {
      const worst = Math.max(...spacings);
      const avg = spacings.reduce((a, b) => a + b, 0) / spacings.length;
      measured = `Terlebar ${fmt(worst)} cm (rata-rata ${fmt(avg)} cm, ${spacings.length} jarak)`;
      status = low(ex.sengkang.yakin) ? "CEK_AHLI" : maxRule(worst, limit, u);
    }
    checks.push({
      id: "jarak-sengkang",
      title: "Jarak sengkang",
      measured,
      limit: `Maksimal ${CRITERIA.maxStirrupSpacingCm} cm (+${fmt(t)} cm toleransi)`,
      status,
      advice:
        status === "PERBAIKAN"
          ? `Rapatkan sengkang menjadi maksimal ${CRITERIA.maxStirrupSpacingCm} cm. Tambah sengkang di jarak yang terlalu lebar.`
          : status === "MEMENUHI"
            ? "Jarak sengkang sesuai."
            : status === "CEK_AHLI"
              ? "Jarak sengkang dekat batas. Ukur ulang dengan meteran di jarak yang paling lebar."
              : "Sengkang tidak terlihat jelas. Foto ulang lebih dekat dengan kartu ukur di samping besi.",
    });
  }

  // 5. Kait sengkang (tanpa toleransi).
  {
    const k = ex.kait.sudut;
    let status: Status;
    if (k === "tidak_terlihat") status = "TIDAK_DINILAI";
    else if (low(ex.kait.yakin)) status = "CEK_AHLI";
    else status = k === "135" ? "MEMENUHI" : "PERBAIKAN";
    checks.push({
      id: "kait",
      title: "Kait sengkang",
      measured: k === "tidak_terlihat" ? "Tidak terlihat" : `Tekukan ${k}°`,
      limit: "Tekukan 135°, panjang kait minimal 6d",
      status,
      advice:
        status === "PERBAIKAN"
          ? "Ubah tekukan ujung sengkang menjadi 135° yang mengunci ke dalam, panjang kait sekitar 6 cm."
          : status === "MEMENUHI"
            ? "Kait sengkang sesuai."
            : "Kait belum terlihat jelas. Foto dari dekat salah satu ujung sengkang.",
    });
  }

  // 6. Sambungan (batas minimal − toleransi konstruksi, dengan error ukur).
  {
    const s = ex.sambungan;
    const d = ex.besiUtama.diameterMm ?? 10;
    const required = (CRITERIA.lapMultiple * d) / 10;
    const limit = required - LAP_TOLERANCE_CM;
    const u = MEASUREMENT_UNCERTAINTY.lapLengthCm;
    let status: Status;
    if (!s.terlihat || s.panjangCm === null) status = "TIDAK_DINILAI";
    else if (low(s.yakin)) status = "CEK_AHLI";
    else {
      status = minRule(s.panjangCm, limit, u);
      if (status === "MEMENUHI" && s.diUjungKolom) status = "PERBAIKAN";
    }
    checks.push({
      id: "sambungan",
      title: "Panjang sambungan",
      measured:
        !s.terlihat || s.panjangCm === null ? "Tidak ada sambungan terlihat" : `± ${fmt(s.panjangCm)} cm`,
      limit: `Minimal ${fmt(required)} cm (40d, −${fmt(LAP_TOLERANCE_CM)} cm toleransi)`,
      status,
      advice:
        status === "PERBAIKAN"
          ? s.diUjungKolom && s.panjangCm !== null && s.panjangCm - u >= limit
            ? "Sambungan berada di ujung kolom. Geser sambungan ke bagian tengah tinggi kolom."
            : `Perpanjang tumpang-tindih sambungan menjadi minimal ${fmt(required)} cm.`
          : status === "MEMENUHI"
            ? "Panjang sambungan sesuai."
            : status === "CEK_AHLI"
              ? "Panjang sambungan dekat batas. Ukur ulang dengan meteran."
              : "Kalau ada sambungan, foto bagian itu dengan kartu ukur di sampingnya.",
    });
  }

  const recommendations: string[] = [];
  if (ex.sengkang.ujungRapat === "tidak") {
    recommendations.push(
      `Saran: rapatkan sengkang di dekat ujung atas dan bawah kolom menjadi ${fmt(CRITERIA.endZoneSpacingCm.min)}–${fmt(CRITERIA.endZoneSpacingCm.max)} cm. Ini rekomendasi, bukan syarat gagal.`,
    );
  }
  recommendations.push(
    "Angkur ke sloof dan ring balok (minimal 40 cm) tidak bisa dinilai dari foto ini. Cek langsung sebelum dicor.",
  );

  const statuses = checks.map((c) => c.status);
  let overall: Overall;
  if (statuses.includes("PERBAIKAN")) overall = "PERBAIKAN";
  else if (statuses.includes("CEK_AHLI") || statuses.filter((s) => s === "TIDAK_DINILAI").length >= 3)
    overall = "CEK_AHLI";
  else overall = "MEMENUHI";

  const fixCount = statuses.filter((s) => s === "PERBAIKAN").length;
  const summary =
    overall === "PERBAIKAN"
      ? `Ada ${fixCount} bagian yang perlu diperbaiki sebelum dicor.`
      : overall === "CEK_AHLI"
        ? "Belum ada yang jelas salah, tapi beberapa bagian perlu dipastikan langsung oleh ahli atau fasilitator."
        : "Bagian yang terlihat di foto memenuhi kriteria pemeriksaan.";

  return {
    overall,
    summary,
    checks,
    recommendations,
    photoIssues,
    aiNote: ex.catatan,
    columnSize,
  };
}

/** Teks ringkas untuk dibagikan lewat WhatsApp. */
export function reportToText(r: Report): string {
  const icon: Record<Status, string> = {
    MEMENUHI: "[OK]",
    CEK_AHLI: "[CEK]",
    PERBAIKAN: "[PERBAIKI]",
    TIDAK_DINILAI: "[-]",
  };
  const lines = [
    `Hasil CekCor: ${OVERALL_LABEL[r.overall].toUpperCase()}`,
    `Kolom ${r.columnSize}x${r.columnSize} cm`,
    r.summary,
    "",
    ...r.checks.map((c) => `${icon[c.status]} ${c.title}: ${c.measured}. ${c.advice}`),
  ];
  if (r.recommendations.length) lines.push("", ...r.recommendations);
  lines.push(
    "",
    "Catatan: CekCor hanya memeriksa tulangan kolom yang terlihat di foto. Bukan pengganti pemeriksaan tenaga ahli.",
  );
  return lines.join("\n");
}
