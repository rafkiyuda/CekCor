/**
 * Deteksi skala dari kartu ukur CekCor (kotak hitam-putih 1 cm).
 *
 * Ini bagian yang MENGUKUR, jadi dibuat dengan kode biasa, bukan AI:
 * di dalam area kartu, kita ambil profil terang-gelap sepanjang sisi panjang kartu,
 * cari titik pergantian hitam/putih, lalu hitung jarak antarpergantian.
 * Jarak itu = 1 cm dalam piksel.
 *
 * File ini sengaja tanpa dependensi supaya bisa diuji langsung dengan Node.
 */

export type Box = { x0: number; y0: number; x1: number; y1: number };

export type ScaleResult = {
  pxPerCm: number;
  /** 0–1: seberapa konsisten jarak antarkotak. */
  confidence: number;
  /** Jumlah kotak (cm) yang terbaca berurutan. */
  squares: number;
  /** Garis yang dipakai mengukur, dalam koordinat gambar (untuk ditampilkan). */
  line: { x0: number; y0: number; x1: number; y1: number };
};

/** RGBA → abu-abu (0–255). */
export function toGray(rgba: Uint8ClampedArray, width: number, height: number): Uint8Array {
  const g = new Uint8Array(width * height);
  for (let i = 0, j = 0; i < g.length; i++, j += 4) {
    g[i] = (rgba[j]! * 299 + rgba[j + 1]! * 587 + rgba[j + 2]! * 114) / 1000;
  }
  return g;
}

function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.round((sorted.length - 1) * p)));
  return sorted[idx]!;
}

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2;
}

/** Cari rangkaian jarak antarpergantian yang seragam (kotak-kotak berurutan). */
function bestRun(crossings: number[]): { pxPerCm: number; squares: number; cv: number; start: number; end: number } | null {
  if (crossings.length < 4) return null;
  const gaps: number[] = [];
  for (let i = 1; i < crossings.length; i++) gaps.push(crossings[i]! - crossings[i - 1]!);
  let best: { pxPerCm: number; squares: number; cv: number; start: number; end: number } | null = null;
  for (let i = 0; i < gaps.length; i++) {
    for (let j = i + 2; j < gaps.length; j++) {
      const run = gaps.slice(i, j + 1);
      const m = median(run);
      if (m < 3) continue;
      if (!run.every((g) => Math.abs(g - m) <= m * 0.22)) continue;
      const mean = run.reduce((a, b) => a + b, 0) / run.length;
      const sd = Math.sqrt(run.reduce((a, b) => a + (b - mean) ** 2, 0) / run.length);
      // Kemiringan garis regresi posisi pergantian vs urutan = px per kotak (lebih tahan noise di ujung).
      const pts = crossings.slice(i, j + 2);
      const n = pts.length;
      const mi = (n - 1) / 2;
      const my = pts.reduce((a, b) => a + b, 0) / n;
      let num = 0;
      let den = 0;
      pts.forEach((p, k) => {
        num += (k - mi) * (p - my);
        den += (k - mi) ** 2;
      });
      const cand = {
        pxPerCm: num / den,
        squares: run.length,
        cv: sd / mean,
        start: crossings[i]!,
        end: crossings[j + 1]!,
      };
      if (!best || cand.squares > best.squares || (cand.squares === best.squares && cand.cv < best.cv)) best = cand;
    }
  }
  return best;
}

/** Titik pergantian terang/gelap (sub-piksel) pada profil 1D. */
function findCrossings(profile: number[]): number[] {
  const sorted = [...profile].sort((a, b) => a - b);
  const lo = percentile(sorted, 0.1);
  const hi = percentile(sorted, 0.9);
  if (hi - lo < 50) return [];
  const t = (lo + hi) / 2;
  const out: number[] = [];
  for (let i = 1; i < profile.length; i++) {
    const a = profile[i - 1]! - t;
    const b = profile[i]! - t;
    if ((a < 0 && b >= 0) || (a >= 0 && b < 0)) {
      out.push(i - 1 + a / (a - b));
    }
  }
  return out;
}

/**
 * @param gray  gambar abu-abu
 * @param box   perkiraan area kartu (piksel). Akan diperlebar sedikit.
 */
export function detectScale(gray: Uint8Array, width: number, height: number, box: Box): ScaleResult | null {
  const bw = box.x1 - box.x0;
  const bh = box.y1 - box.y0;
  if (bw <= 2 || bh <= 2) return null;
  const vertical = bh >= bw;
  const padLong = (vertical ? bh : bw) * 0.12;
  const x0 = Math.max(0, Math.floor(box.x0 - (vertical ? 0 : padLong)));
  const x1 = Math.min(width - 1, Math.ceil(box.x1 + (vertical ? 0 : padLong)));
  const y0 = Math.max(0, Math.floor(box.y0 - (vertical ? padLong : 0)));
  const y1 = Math.min(height - 1, Math.ceil(box.y1 + (vertical ? padLong : 0)));

  let best: ScaleResult | null = null;
  const lanes = 15;
  for (let k = 1; k < lanes; k++) {
    const f = k / lanes;
    const profile: number[] = [];
    if (vertical) {
      const x = Math.round(box.x0 + bw * f);
      if (x < 1 || x >= width - 1) continue;
      for (let y = y0; y <= y1; y++) {
        const r = y * width;
        profile.push((gray[r + x - 1]! + gray[r + x]! + gray[r + x + 1]!) / 3);
      }
    } else {
      const y = Math.round(box.y0 + bh * f);
      if (y < 1 || y >= height - 1) continue;
      for (let x = x0; x <= x1; x++) {
        profile.push((gray[(y - 1) * width + x]! + gray[y * width + x]! + gray[(y + 1) * width + x]!) / 3);
      }
    }
    const run = bestRun(findCrossings(profile));
    if (!run || run.squares < 5) continue;
    const confidence = Math.max(0, Math.min(1, (run.squares / 10) * (1 - run.cv * 4)));
    const line = vertical
      ? { x0: box.x0 + bw * f, y0: y0 + run.start, x1: box.x0 + bw * f, y1: y0 + run.end }
      : { x0: x0 + run.start, y0: box.y0 + bh * f, x1: x0 + run.end, y1: box.y0 + bh * f };
    const cand: ScaleResult = { pxPerCm: run.pxPerCm, confidence, squares: run.squares, line };
    if (!best || cand.squares > best.squares || (cand.squares === best.squares && cand.confidence > best.confidence)) {
      best = cand;
    }
  }
  return best;
}

/** Jarak dua titik dalam cm. */
export function distanceCm(a: { x: number; y: number }, b: { x: number; y: number }, pxPerCm: number): number {
  return Math.hypot(a.x - b.x, a.y - b.y) / pxPerCm;
}
