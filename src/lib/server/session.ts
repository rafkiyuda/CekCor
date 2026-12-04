import "server-only";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { hmac, safeEqual, sessionSecret } from "./crypto";

export type Role = "tim" | "ahli";
export type Session = { role: Role; nama: string; exp: number };

export const ROLE_LABEL: Record<Role, string> = { tim: "Tim pilot", ahli: "Tenaga ahli" };

const COOKIE = "cekcor_sesi";
const MAX_AGE_SEC = 7 * 24 * 60 * 60;

/** Password tiap peran diambil dari variabel lingkungan; tidak ada nilai bawaan. */
export function rolePassword(role: Role): string | null {
  const v = role === "tim" ? process.env.CEKCOR_TIM_PASSWORD : process.env.CEKCOR_AHLI_PASSWORD;
  return v && v.length >= 8 ? v : null;
}

export function authConfigured(): boolean {
  return Boolean(sessionSecret() && rolePassword("tim") && rolePassword("ahli"));
}

function encode(s: Session): string {
  const body = Buffer.from(JSON.stringify(s)).toString("base64url");
  return `${body}.${hmac(`sesi:${body}`)}`;
}

function decode(value: string | undefined): Session | null {
  if (!value || !sessionSecret()) return null;
  const [body, sig] = value.split(".");
  if (!body || !sig || !safeEqual(sig, hmac(`sesi:${body}`))) return null;
  try {
    const s = JSON.parse(Buffer.from(body, "base64url").toString()) as Session;
    if ((s.role !== "tim" && s.role !== "ahli") || typeof s.exp !== "number") return null;
    if (s.exp * 1000 < Date.now()) return null;
    return s;
  } catch {
    return null;
  }
}

export async function getSession(): Promise<Session | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  // Masa berlaku dicek dengan jam saat permintaan, bukan saat prerender.
  await io();
  return decode(value);
}

/** Wajib login; kalau perannya tidak cocok, kembali ke ringkasan. */
export async function requireSession(roles?: Role[]): Promise<Session> {
  const s = await getSession();
  if (!s) redirect("/ruang-kerja/masuk");
  if (roles && !roles.includes(s.role)) redirect("/ruang-kerja");
  return s;
}

export async function startSession(role: Role, nama: string) {
  const exp = Math.floor(Date.now() / 1000) + MAX_AGE_SEC;
  (await cookies()).set(COOKIE, encode({ role, nama, exp }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE_SEC,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}
