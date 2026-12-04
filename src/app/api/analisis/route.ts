import { z } from "zod";
import { AnalysisError, analyzeImage } from "@/lib/gemini";
import { evaluate } from "@/lib/rules";
import { rateLimit } from "@/lib/rate-limit";

export const maxDuration = 60;

/** Foto sudah dikecilkan di browser; batas ini menjaga di bawah limit body Vercel (4,5 MB). */
const MAX_BYTES = 3 * 1024 * 1024;

const bodySchema = z.object({
  image: z.string().min(100).max(Math.ceil((MAX_BYTES * 4) / 3) + 8),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp"]),
  columnSize: z.union([z.literal(12), z.literal(15), z.literal(20)]).default(15),
});

function json(status: number, body: Record<string, unknown>, headers?: HeadersInit) {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

function sniffMime(buf: Buffer): string | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "image/jpeg";
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])))
    return "image/png";
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP")
    return "image/webp";
  return null;
}

function clientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim();
  return req.headers.get("x-real-ip") ?? "unknown";
}

export async function POST(req: Request) {
  // Hanya terima permintaan dari situs ini sendiri.
  const origin = req.headers.get("origin");
  const host = req.headers.get("x-forwarded-host") ?? req.headers.get("host");
  if (origin && host) {
    let originHost: string | null = null;
    try {
      originHost = new URL(origin).host;
    } catch {
      originHost = null;
    }
    if (originHost !== host) {
      return json(403, { code: "FORBIDDEN", message: "Permintaan ditolak." });
    }
  }

  const limit = rateLimit(clientIp(req));
  if (!limit.ok) {
    return json(
      429,
      {
        code: "RATE_LIMITED",
        message: `Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil(limit.retryAfterSec / 60)} menit.`,
      },
      { "Retry-After": String(limit.retryAfterSec) },
    );
  }

  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_BYTES * 1.5) {
    return json(413, { code: "TOO_LARGE", message: "Ukuran foto terlalu besar." });
  }

  let body: z.infer<typeof bodySchema>;
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) {
      return json(400, { code: "BAD_REQUEST", message: "Data foto tidak valid." });
    }
    body = parsed.data;
  } catch {
    return json(400, { code: "BAD_REQUEST", message: "Data foto tidak valid." });
  }

  const buf = Buffer.from(body.image, "base64");
  if (buf.length > MAX_BYTES) {
    return json(413, { code: "TOO_LARGE", message: "Ukuran foto terlalu besar." });
  }
  const realMime = sniffMime(buf);
  if (!realMime) {
    return json(415, { code: "BAD_IMAGE", message: "File bukan foto JPG, PNG, atau WebP." });
  }

  try {
    const extraction = await analyzeImage(buf.toString("base64"), realMime);
    const report = evaluate(extraction, body.columnSize);
    return json(200, { report });
  } catch (err) {
    if (err instanceof AnalysisError) {
      if (err.code === "NOT_CONFIGURED") {
        return json(503, {
          code: "NOT_CONFIGURED",
          message: "Analisis AI belum diaktifkan di server ini. Coba pakai foto contoh dulu.",
        });
      }
      return json(502, {
        code: err.code,
        message: "AI gagal membaca foto. Coba lagi sebentar lagi atau pakai foto lain.",
      });
    }
    console.error("[analisis] error tak terduga:", err);
    return json(500, { code: "INTERNAL", message: "Terjadi kesalahan di server. Coba lagi." });
  }
}
