import type { Extraction, Measurement, NormPoint } from "./rules";
import { ILLU, rebarGeometry } from "./geometry";

export type RebarScene = {
  /** Jarak antarsengkang dari bawah ke atas, dalam cm. */
  spacings: number[];
  hook: "135" | "90";
  bars: number;
  barThickness: number;
  stirrupThickness: number;
  lap?: { fromCm: number; lengthCm: number };
};

type SampleRead = Omit<Extraction, "acuan" | "sengkang" | "sambungan"> & {
  sengkang: Omit<Extraction["sengkang"], "titik">;
  sambungan: Pick<Extraction["sambungan"], "terlihat" | "diUjungKolom" | "yakin">;
};

export type Sample = {
  id: string;
  title: string;
  caption: string;
  scene: RebarScene;
  /** Hasil baca "AI" untuk contoh (ditulis manual, titiknya dihitung dari gambar). */
  extraction: Extraction;
};

/**
 * Titik sengkang, kotak kartu ukur, dan ujung sambungan dihitung dari geometri
 * ilustrasi, lalu sengaja digeser sedikit supaya mirip usulan AI sungguhan.
 * Skalanya tetap dideteksi kode dari gambar kartu, sama seperti foto asli.
 */
function buildExtraction(scene: RebarScene, read: SampleRead): Extraction {
  const g = rebarGeometry(scene, true);
  const nx = (x: number) => Math.round((x / g.width) * 1000);
  const ny = (y: number) => Math.round((y / g.height) * 1000);
  const jitter = [0.4, -0.3, 0.2, -0.4, 0.3, -0.2, 0.35, -0.25, 0.1, -0.35];
  const titik: NormPoint[] = g.ys.map((y, i) => ({ x: nx(g.x0) + 2, y: ny(y + (jitter[i % jitter.length] ?? 0)) }));
  const card = g.card!;
  return {
    ...read,
    acuan: {
      kotak: { x0: nx(card.x - 2), y0: ny(card.y - 3), x1: nx(card.x + card.w + 1), y1: ny(card.y + card.h + 2) },
    },
    sengkang: { ...read.sengkang, titik },
    sambungan: {
      ...read.sambungan,
      awal: g.lap ? { x: nx(g.lap.x), y: ny(g.lap.yStart) } : null,
      akhir: g.lap ? { x: nx(g.lap.x), y: ny(g.lap.yEnd) } : null,
    },
  };
}

const SCENES: Record<string, RebarScene> = {
  rapi: {
    spacings: [7.5, 10, 15, 14, 15, 15, 13, 10, 7.5],
    hook: "135",
    bars: 4,
    barThickness: 5,
    stirrupThickness: 3.5,
  },
  jarang: {
    spacings: [20, 22, 19, 21, 20],
    hook: "90",
    bars: 4,
    barThickness: 5,
    stirrupThickness: 2.4,
  },
  batas: {
    spacings: [16, 15.5, 16.4, 16, 15.8],
    hook: "135",
    bars: 4,
    barThickness: 5,
    stirrupThickness: 3.5,
    lap: { fromCm: 30, lengthCm: 38 },
  },
};

export const SAMPLES: Sample[] = [
  {
    id: "rapi",
    title: "Kolom rapi",
    caption: "4 besi D10, sengkang Ø8 tiap ±15 cm, kait 135°",
    scene: SCENES.rapi!,
    extraction: buildExtraction(SCENES.rapi!, {
      foto: { tulanganKolom: true, layak: true, masalah: [], jenisAcuan: "kartu_ukur" },
      besiUtama: { jumlah: 4, diameterMm: 10, yakin: "tinggi" },
      sengkang: { diameterMm: 8, yakin: "tinggi", ujungRapat: "ya" },
      kait: { sudut: "135", yakin: "tinggi" },
      sambungan: { terlihat: false, diUjungKolom: null, yakin: "tinggi" },
      catatan: "Contoh ilustrasi. Kartu ukur terlihat jelas di samping besi utama.",
    }),
  },
  {
    id: "jarang",
    title: "Sengkang jarang",
    caption: "Sengkang Ø6 tiap ±20 cm, kait 90°",
    scene: SCENES.jarang!,
    extraction: buildExtraction(SCENES.jarang!, {
      foto: { tulanganKolom: true, layak: true, masalah: [], jenisAcuan: "kartu_ukur" },
      besiUtama: { jumlah: 4, diameterMm: 10, yakin: "tinggi" },
      sengkang: { diameterMm: 6, yakin: "tinggi", ujungRapat: "tidak" },
      kait: { sudut: "90", yakin: "tinggi" },
      sambungan: { terlihat: false, diUjungKolom: null, yakin: "tinggi" },
      catatan: "Contoh ilustrasi. Pola yang sering ditemukan di lapangan.",
    }),
  },
  {
    id: "batas",
    title: "Dekat batas",
    caption: "Sengkang ±16 cm, sambungan ±38 cm",
    scene: SCENES.batas!,
    extraction: buildExtraction(SCENES.batas!, {
      foto: { tulanganKolom: true, layak: true, masalah: [], jenisAcuan: "kartu_ukur" },
      besiUtama: { jumlah: 4, diameterMm: 10, yakin: "tinggi" },
      sengkang: { diameterMm: 8, yakin: "sedang", ujungRapat: "tidak_terlihat" },
      kait: { sudut: "135", yakin: "tinggi" },
      sambungan: { terlihat: true, diUjungKolom: false, yakin: "sedang" },
      catatan: "Contoh ilustrasi. Jarak sengkang dan sambungan dekat batas.",
    }),
  },
];

/** Ukuran "sempurna" dari gambar contoh, untuk pratinjau statis (mis. mockup HP). */
export function idealMeasurement(scene: RebarScene): Measurement {
  return {
    pxPerCm: ILLU.K,
    scaleMethod: "otomatis",
    spacingsCm: scene.spacings,
    lapCm: scene.lap?.lengthCm ?? null,
  };
}
