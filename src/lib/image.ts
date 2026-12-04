/** Pengolahan foto di browser: dikecilkan dulu agar cepat dikirim lewat sinyal lemah. */

export type PreparedImage = {
  base64: string;
  mimeType: "image/jpeg";
  previewUrl: string;
  width: number;
  height: number;
  bytes: number;
};

const MAX_SIDE = 1600;
const MAX_INPUT_BYTES = 25 * 1024 * 1024;

export class ImageError extends Error {}

/**
 * Muat gambar lewat event load. `img.decode()` bisa menggantung di tab latar
 * belakang pada sebagian browser, jadi tidak dipakai.
 */
export function loadImage(url: string, timeoutMs = 15_000): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      reject(new Error("load error"));
    };
    img.src = url;
  });
}

async function decode(file: File): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup: () => void }> {
  if ("createImageBitmap" in window) {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { source: bmp, width: bmp.width, height: bmp.height, cleanup: () => bmp.close() };
    } catch {
      // lanjut ke cara cadangan
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url),
    };
  } catch {
    URL.revokeObjectURL(url);
    throw new ImageError("Foto tidak bisa dibuka. Coba foto berformat JPG atau PNG.");
  }
}

export async function prepareImage(file: File): Promise<PreparedImage> {
  if (!file.type.startsWith("image/") && !/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)) {
    throw new ImageError("File yang dipilih bukan foto.");
  }
  if (file.size > MAX_INPUT_BYTES) {
    throw new ImageError("Foto terlalu besar (lebih dari 25 MB).");
  }

  const { source, width, height, cleanup } = await decode(file);
  try {
    if (width < 300 || height < 300) {
      throw new ImageError("Resolusi foto terlalu kecil. Foto ulang lebih dekat.");
    }
    const scale = Math.min(1, MAX_SIDE / Math.max(width, height));
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new ImageError("Browser ini tidak bisa memproses foto.");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(source, 0, 0, w, h);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85));
    if (!blob) throw new ImageError("Foto gagal diproses. Coba lagi.");
    const base64 = await blobToBase64(blob);
    return {
      base64,
      mimeType: "image/jpeg",
      previewUrl: URL.createObjectURL(blob),
      width: w,
      height: h,
      bytes: blob.size,
    };
  } finally {
    cleanup();
  }
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result);
      resolve(result.slice(result.indexOf(",") + 1));
    };
    reader.onerror = () => reject(new ImageError("Foto gagal dibaca."));
    reader.readAsDataURL(blob);
  });
}
