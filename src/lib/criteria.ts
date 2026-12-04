/**
 * Kriteria pemeriksaan tulangan kolom praktis rumah 1 lantai.
 *
 * Semua angka di sini berasal dari PRD CekCor v0.3 dan riset parameter.
 * Statusnya masih USULAN dan menunggu ACC dosen Teknik Sipil, jadi semua
 * angka sengaja dikumpulkan di satu file agar mudah diubah.
 */

export type ColumnSize = 12 | 15 | 20;

export const COLUMN_SIZES: { value: ColumnSize; label: string }[] = [
  { value: 12, label: "12 × 12 cm" },
  { value: 15, label: "15 × 15 cm" },
  { value: 20, label: "20 × 20 cm" },
];

/** Kriteria desain (S). */
export const CRITERIA = {
  /** Jumlah besi utama minimal. */
  minMainBars: 4,
  /** Diameter besi utama minimal (mm). D10 dan D12 sama-sama lolos. */
  minMainBarDiameterMm: 10,
  /** Diameter sengkang minimal (mm). */
  minStirrupDiameterMm: 8,
  /** Jarak sengkang maksimal (cm). */
  maxStirrupSpacingCm: 15,
  /** Panjang sambungan minimal, kelipatan diameter besi (40d). */
  lapMultiple: 40,
  /** Sengkang rapat di ujung kolom: rekomendasi, bukan syarat gagal (cm). */
  endZoneSpacingCm: { min: 7.5, max: 10 },
} as const;

/**
 * Toleransi konstruksi (T), diusulkan dari ACI 117 yang dirujuk SNI 6880:2016 §1.6.2.1.
 * Jarak sengkang: "the lesser of 3 in. or 1 in. per ft of least column width".
 */
export function stirrupSpacingTolerance(columnSizeCm: number): number {
  const perFoot = (2.54 * columnSizeCm) / 30.48;
  const t = Math.min(7.62, perFoot);
  return Math.floor(t * 10) / 10;
}

/** Toleransi panjang sambungan (cm): ACI 117 §2.2.8, −1 in. */
export const LAP_TOLERANCE_CM = 2.5;

/**
 * Ketidakpastian ukur sistem (U), persentil 95 dari |hasil sistem − meteran|.
 * NILAI SEMENTARA dari simulasi; wajib diganti hasil uji banding meteran (Tahap A).
 */
export const MEASUREMENT_UNCERTAINTY = {
  stirrupSpacingCm: 0.42,
  lapLengthCm: 3.2,
} as const;

export type Source = { label: string; href: string };

export const SOURCES = {
  bukuSaku: {
    label: "Buku Saku Rumah Layak Huni 2025, Kementerian PKP",
    href: "https://website-perumahan.s3.ap-southeast-1.amazonaws.com/prod-storage/p2p-jawa-ii/produk/buku-saku-rumah-layak-huni/01k0tn7dqg4j9h42qs0qrxf1sp.pdf",
  },
  boen: {
    label: "Teddy Boen, UNCRD 2009",
    href: "https://uncrd.un.org/sites/uncrd.un.org//files/2009_constructing_seismic_resistant_masonry_houses_in_indonesia.pdf",
  },
  sni6880: {
    label: "SNI 6880:2016 §1.6.2.1",
    href: "https://klinikkonstruksi.jogjaprov.go.id/storage/images/peraturan/SNI%206880-2016%20Spesifikasi%20Beton%20Struktural.pdf",
  },
  aci117: {
    label: "ACI 117-10 §2.2.5, §2.2.8",
    href: "https://www.pa.gov/content/dam/copapwp-pagov/en/dli/documents/ucc/documents/2018-icc-code-review-public-comments/szoke-117-10.pdf",
  },
  eeriDesign: {
    label: "EERI Seismic Design Guide for Confined Masonry, 2011",
    href: "https://www.confinedmasonry.org/wp-content/uploads/2009/09/ConfinedMasonryDesignGuide82011.pdf",
  },
  eeriConstruction: {
    label: "EERI Construction Guide for Confined Masonry, 2015",
    href: "https://confinedmasonry.org/construction-guidelines-page/",
  },
  unesco: {
    label: "UNESCO/IAEE Guidelines, Bab 4",
    href: "https://www.confinedmasonry.org/wp-content/uploads/2018/11/Chapter4_Guidelines-EarthquakeResistantNon-Engineered-Construction.pdf",
  },
  buildChange: {
    label: "Build Change Indonesia Construction Checklist",
    href: "https://www.confinedmasonry.org/wp-content/uploads/2009/09/Build-Change-Indonesia-Construction-Checklist.pdf",
  },
  narafu: {
    label: "Narafu dkk., 15WCEE 2012",
    href: "https://www.iitk.ac.in/nicee/wcee/article/WCEE2012_0168.pdf",
  },
  ahadian: {
    label: "Ahadian & Tuhuteru 2020, audit 50 rumah",
    href: "https://ejournal.unkhair.ac.id/index.php/sipils/article/download/41-52/1521",
  },
  juknis: {
    label: "Juknis BSPS 2026 (SE Dirjen TKPR 01/SE/Dt/2026)",
    href: "https://my.pkp.go.id/infohukum/SE%20TKPR%2001%202026%20-%20Petunjuk%20Teknis%20Penyelenggaraan%20Program%20Bantuan%20Pembangunan%20Rumah%20Swadaya.pdf",
  },
} satisfies Record<string, Source>;

export type CriteriaRow = {
  item: string;
  criterion: string;
  tolerance: string;
  checkedFromPhoto: boolean;
  sources: Source[];
};

export const CRITERIA_TABLE: CriteriaRow[] = [
  {
    item: "Jumlah besi utama",
    criterion: "Minimal 4 batang",
    tolerance: "Tidak ada, tidak boleh kurang",
    checkedFromPhoto: true,
    sources: [SOURCES.bukuSaku, SOURCES.boen, SOURCES.aci117],
  },
  {
    item: "Diameter besi utama",
    criterion: "Minimal 10 mm (D10 dan D12 lolos)",
    tolerance: "Tidak ada",
    checkedFromPhoto: true,
    sources: [SOURCES.bukuSaku, SOURCES.boen],
  },
  {
    item: "Diameter sengkang",
    criterion: "Minimal 8 mm",
    tolerance: "Tidak ada",
    checkedFromPhoto: true,
    sources: [SOURCES.bukuSaku, SOURCES.unesco],
  },
  {
    item: "Jarak sengkang",
    criterion: "Maksimal 15 cm",
    tolerance: "+1,2 cm untuk kolom 15 cm (ACI 117)",
    checkedFromPhoto: true,
    sources: [SOURCES.bukuSaku, SOURCES.aci117, SOURCES.sni6880],
  },
  {
    item: "Kait sengkang",
    criterion: "Ditekuk 135°, panjang kait minimal 6d",
    tolerance: "Tidak ada; kait 90° perlu diperbaiki",
    checkedFromPhoto: true,
    sources: [SOURCES.bukuSaku, SOURCES.eeriConstruction, SOURCES.buildChange],
  },
  {
    item: "Panjang sambungan",
    criterion: "Minimal 40d (40 cm untuk besi 10 mm), tidak di ujung kolom",
    tolerance: "−2,5 cm (ACI 117)",
    checkedFromPhoto: true,
    sources: [SOURCES.boen, SOURCES.eeriDesign, SOURCES.aci117],
  },
  {
    item: "Sengkang rapat di ujung kolom",
    criterion: "Rekomendasi 7,5–10 cm di dekat ujung atas dan bawah",
    tolerance: "Saran, bukan syarat gagal",
    checkedFromPhoto: true,
    sources: [SOURCES.eeriConstruction, SOURCES.narafu],
  },
  {
    item: "Angkur ke sloof dan ring balok",
    criterion: "Minimal 40 cm",
    tolerance: "−2,5 cm",
    checkedFromPhoto: false,
    sources: [SOURCES.bukuSaku, SOURCES.boen],
  },
];
