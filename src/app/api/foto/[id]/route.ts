import { getSession } from "@/lib/server/session";
import { getStore, isUuid } from "@/lib/server/store";

/**
 * Foto kolom tidak pernah publik. Boleh dibuka oleh tim/ahli yang login,
 * atau lewat link tukang/pemilik untuk rumah yang sama (?akses=token).
 */
export async function GET(req: Request, ctx: RouteContext<"/api/foto/[id]">) {
  const { id } = await ctx.params;
  const store = getStore();
  if (!store || !isUuid(id)) return new Response("Tidak ditemukan", { status: 404 });

  const p = await store.getPemeriksaan(id);
  if (!p) return new Response("Tidak ditemukan", { status: 404 });

  let allowed = Boolean(await getSession());
  if (!allowed) {
    const token = new URL(req.url).searchParams.get("akses");
    if (token && token.length <= 64) {
      const rumah = await store.getRumah(p.rumahId);
      allowed = Boolean(rumah && (rumah.tokenTukang === token || rumah.tokenPemilik === token));
    }
  }
  if (!allowed) return new Response("Tidak diizinkan", { status: 403 });

  const foto = await store.readFoto(p.fotoPath);
  if (!foto) return new Response("Tidak ditemukan", { status: 404 });

  return new Response(new Uint8Array(foto), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "private, max-age=3600",
      "X-Robots-Tag": "noindex",
    },
  });
}
