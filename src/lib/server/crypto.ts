import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export function sessionSecret(): string | null {
  const s = process.env.CEKCOR_SESSION_SECRET;
  return s && s.length >= 32 ? s : null;
}

export function hmac(data: string): string {
  const secret = sessionSecret();
  if (!secret) throw new Error("CEKCOR_SESSION_SECRET belum diisi (minimal 32 karakter).");
  return createHmac("sha256", secret).update(data).digest("base64url");
}

export function safeEqual(a: string, b: string): boolean {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

/** Token acak untuk link tukang dan link laporan pemilik (tidak bisa ditebak). */
export function randomToken(bytes = 18): string {
  return randomBytes(bytes).toString("base64url");
}

/** Kode rumah singkat yang mudah dibaca, tanpa huruf yang mirip (0/O, 1/I). */
export function shortCode(): string {
  const alphabet = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
  const b = randomBytes(5);
  let out = "";
  for (let i = 0; i < 5; i++) out += alphabet[b[i]! % alphabet.length];
  return `R-${out}`;
}

/**
 * Tanda tangan hasil baca AI, mengikat foto dan hasil bacanya. Server menolak
 * kiriman tukang yang hasil bacanya diubah atau fotonya ditukar.
 */
export function signExtraction(image: Buffer, extraction: unknown): string | null {
  if (!sessionSecret()) return null;
  const digest = createHash("sha256").update(image).digest("base64url");
  return hmac(`ekstraksi:${digest}:${JSON.stringify(extraction)}`);
}

export function verifyExtraction(image: Buffer, extraction: unknown, sig: string): boolean {
  const expected = signExtraction(image, extraction);
  return expected !== null && safeEqual(expected, sig);
}
