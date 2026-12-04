import { z } from "zod";
import { extractionSchema, evaluate, precheck } from "@/lib/rules";
import { rateLimit } from "@/lib/rate-limit";
import { verifyExtraction } from "@/lib/server/crypto";
import { clientIp, isJpeg, json, sameOrigin } from "@/lib/server/http";
import { getStore } from "@/lib/server/store";

export const maxDuration = 30;

const MAX_BYTES = 3 * 1024 * 1024;
const coord = z.number().min(0).max(1000);
const point = z.object({ x: coord, y: coord });

const bodySchema = z.object({
  token: z.string().min(10).max(64),
  kolomId: z.string().min(1).max(64),
  image: z.string().min(100).max(Math.ceil((MAX_BYTES * 4) / 3) + 8),
  fotoW: z.number().int().min(50).max(4000),
  fotoH: z.number().int().min(50).max(4000),
  extraction: z.unknown(),
  sig: z.string().min(10).max(128),
  measurement: z.object({
    pxPerCm: z.number().positive().max(1000).nullable(),
    scaleMethod: z.enum(["otomatis", "manual"]).nullable(),
    spacingsCm: z.array(z.number().min(0).max(300)).max(40),
    lapCm: z.number().min(0).max(500).nullable(),
  }),
  marks: z.object({
    sengkang: z.array(point).max(40),
    sambungan: z.object({ a: point, b: point }).nullable(),
    skala: z.object({ a: point, b: point, cm: z.number().positive().max(300) }).nullable(),
  }),
});

/** Tukang mengirim hasil satu kolom. Status otomatis dihitung dari laporan; zona ragu masuk antrean tenaga ahli. */
export async function POST(req: Request) {
  if (!sameOrigin(req)) return json(403, { message: "Permintaan ditolak." });

  const store = getStore();
  if (!store) return json(503, { message: "Penyimpanan belum disiapkan di server ini." });

  const limit = rateLimit(`kirim:${clientIp(req)}`);
  if (!limit.ok) return json(429, { message: "Terlalu banyak kiriman. Coba lagi sebentar lagi." });

  if (Number(req.headers.get("content-length") ?? 0) > MAX_BYTES * 1.6) {
    return json(413, { message: "Ukuran foto terlalu besar." });
  }

  let body: z.infer<typeof bodySchema>;
  try {
    const parsed = bodySchema.safeParse(await req.json());
    if (!parsed.success) return json(400, { message: "Data kiriman tidak valid." });
    body = parsed.data;
  } catch {
    return json(400, { message: "Data kiriman tidak valid." });
  }

  const rumah = await store.getRumahByToken("tokenTukang", body.token);
  if (!rumah) return json(404, { message: "Link rumah tidak dikenal. Minta link baru ke tim pilot." });
  const kolom = (await store.listKolom([rumah.id])).find((k) => k.id === body.kolomId);
  if (!kolom) return json(404, { message: "Kolom tidak ditemukan." });

  const foto = Buffer.from(body.image, "base64");
  if (foto.length > MAX_BYTES || !isJpeg(foto)) return json(415, { message: "Foto harus JPG dari kamera atau galeri." });

  // Hasil baca AI harus asli dari server ini dan cocok dengan foto yang dikirim.
  if (!verifyExtraction(foto, body.extraction, body.sig)) {
    return json(400, { message: "Hasil baca foto tidak cocok. Ulangi pemeriksaan foto ini." });
  }
  const ex = extractionSchema.safeParse(body.extraction);
  if (!ex.success) return json(400, { message: "Hasil baca foto tidak valid." });

  // Penilaian dihitung ulang di server; hasil dari browser tidak dipercaya.
  const report = precheck(ex.data, rumah.ukuranKolom) ?? evaluate(ex.data, body.measurement, rumah.ukuranKolom);
  if (report.overall === "FOTO_ULANG") {
    return json(422, { message: "Foto ini perlu diulang dulu sebelum dikirim." });
  }

  try {
    const p = await store.insertPemeriksaan(
      {
        kolomId: kolom.id,
        rumahId: rumah.id,
        fotoW: body.fotoW,
        fotoH: body.fotoH,
        extraction: ex.data,
        measurement: body.measurement,
        marks: body.marks,
        report,
        statusSistem: report.overall,
      },
      foto,
    );
    return json(200, { id: p.id, status: report.overall });
  } catch {
    return json(500, { message: "Gagal menyimpan. Coba kirim lagi." });
  }
}
