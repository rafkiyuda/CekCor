import type { Extraction } from "./rules";

export type RebarScene = {
  /** Jarak antarsengkang dari bawah ke atas, dalam cm. */
  spacings: number[];
  hook: "135" | "90";
  bars: number;
  barThickness: number;
  stirrupThickness: number;
  lap?: { fromCm: number; lengthCm: number };
};

export type Sample = {
  id: string;
  title: string;
  caption: string;
  scene: RebarScene;
  extraction: Extraction;
};

/**
 * Contoh ilustrasi untuk mencoba alur tanpa kamera atau kunci API.
 * Angka hasil baca ditulis manual; penilaiannya tetap lewat `evaluate`.
 */
export const SAMPLES: Sample[] = [
  {
    id: "rapi",
    title: "Kolom rapi",
    caption: "4 besi D10, sengkang Ø8 tiap ±15 cm, kait 135°",
    scene: {
      spacings: [7.5, 10, 15, 14, 15, 15, 13, 10, 7.5],
      hook: "135",
      bars: 4,
      barThickness: 5,
      stirrupThickness: 3.5,
    },
    extraction: {
      foto: { tulanganKolom: true, layak: true, masalah: [], jenisAcuan: "kartu_ukur" },
      besiUtama: { jumlah: 4, diameterMm: 10, yakin: "tinggi" },
      sengkang: {
        diameterMm: 8,
        jarakCm: [15, 14, 15, 15, 13],
        yakin: "tinggi",
        ujungRapat: "ya",
      },
      kait: { sudut: "135", yakin: "tinggi" },
      sambungan: { terlihat: false, panjangCm: null, diUjungKolom: null, yakin: "tinggi" },
      catatan: "Contoh ilustrasi. Kartu ukur terlihat jelas di samping besi utama.",
    },
  },
  {
    id: "jarang",
    title: "Sengkang jarang",
    caption: "Sengkang Ø6 tiap ±20 cm, kait 90°",
    scene: {
      spacings: [20, 22, 19, 21, 20],
      hook: "90",
      bars: 4,
      barThickness: 5,
      stirrupThickness: 2.4,
    },
    extraction: {
      foto: { tulanganKolom: true, layak: true, masalah: [], jenisAcuan: "kartu_ukur" },
      besiUtama: { jumlah: 4, diameterMm: 10, yakin: "tinggi" },
      sengkang: {
        diameterMm: 6,
        jarakCm: [20, 22, 19, 21, 20],
        yakin: "tinggi",
        ujungRapat: "tidak",
      },
      kait: { sudut: "90", yakin: "tinggi" },
      sambungan: { terlihat: false, panjangCm: null, diUjungKolom: null, yakin: "tinggi" },
      catatan: "Contoh ilustrasi. Pola yang sering ditemukan di lapangan.",
    },
  },
  {
    id: "batas",
    title: "Dekat batas",
    caption: "Sengkang ±16 cm, sambungan ±38 cm",
    scene: {
      spacings: [16, 15.5, 16.4, 16, 15.8],
      hook: "135",
      bars: 4,
      barThickness: 5,
      stirrupThickness: 3.5,
      lap: { fromCm: 30, lengthCm: 38 },
    },
    extraction: {
      foto: { tulanganKolom: true, layak: true, masalah: [], jenisAcuan: "meteran" },
      besiUtama: { jumlah: 4, diameterMm: 10, yakin: "tinggi" },
      sengkang: {
        diameterMm: 8,
        jarakCm: [16, 15.5, 16.4, 16, 15.8],
        yakin: "sedang",
        ujungRapat: "tidak_terlihat",
      },
      kait: { sudut: "135", yakin: "tinggi" },
      sambungan: { terlihat: true, panjangCm: 38, diUjungKolom: false, yakin: "sedang" },
      catatan: "Contoh ilustrasi. Meteran terlihat, tetapi agak miring.",
    },
  },
];
