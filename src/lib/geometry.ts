import type { RebarScene } from "./samples";

/** Ukuran gambar ilustrasi tulangan (dipakai komponen SVG dan data contoh). */
export const ILLU = {
  K: 4.2, // piksel per cm
  COL: 15,
  MARGIN: 9,
  DX: 13,
  DY: 9,
} as const;

export type RebarGeometry = {
  width: number;
  height: number;
  x0: number;
  x1: number;
  top: number;
  bottom: number;
  /** Posisi y tiap sengkang, dari bawah ke atas. */
  ys: number[];
  card: { x: number; y: number; w: number; h: number } | null;
  lap: { x: number; yStart: number; yEnd: number } | null;
};

export function rebarGeometry(scene: RebarScene, showCard = true): RebarGeometry {
  const { K, COL, MARGIN, DX } = ILLU;
  const totalCm = scene.spacings.reduce((a, b) => a + b, 0) + MARGIN * 2;
  const height = totalCm * K;
  const x0 = showCard ? 64 : 22;
  const x1 = x0 + COL * K;
  const top = 18;
  const bottom = top + height;
  const width = x1 + DX + 52;

  const ys: number[] = [];
  let acc = MARGIN;
  ys.push(bottom - acc * K);
  for (const s of scene.spacings) {
    acc += s;
    ys.push(bottom - acc * K);
  }

  const cardTop = bottom - (MARGIN + 6) * K - 10 * K;
  const card = showCard ? { x: 20, y: cardTop, w: 3 * K, h: 10 * K } : null;
  const lap = scene.lap
    ? {
        x: x1 + scene.barThickness + 1.5,
        yStart: bottom - scene.lap.fromCm * K,
        yEnd: bottom - (scene.lap.fromCm + scene.lap.lengthCm) * K,
      }
    : null;

  return { width, height: bottom + 30, x0, x1, top, bottom, ys, card, lap };
}
