import "server-only";
import { existsSync } from "node:fs";
import path from "node:path";

/**
 * Gambar opsional di public/images. Kalau file belum ada, komponen memakai
 * ilustrasi cadangan (ikon), jadi situs tetap rapi sebelum gambar dibuat.
 * Daftar nama file dan prompt-nya ada di docs/PROMPT_GAMBAR.md.
 */
export function imageSrc(name: string): string | null {
  if (!/^[a-z0-9-]+\.(webp|jpg|png)$/.test(name)) return null;
  return existsSync(path.join(process.cwd(), "public", "images", name)) ? `/images/${name}` : null;
}

export const TIP_IMAGES = ["panduan-kartu.webp", "panduan-jarak.webp", "panduan-tegak.webp", "panduan-terang.webp"] as const;

export function tipImageMap(): Record<string, string | null> {
  return Object.fromEntries(TIP_IMAGES.map((n) => [n, imageSrc(n)]));
}
