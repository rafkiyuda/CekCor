import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, FileText, HardHat } from "lucide-react";
import { requireSession } from "@/lib/server/session";
import { getStore } from "@/lib/server/store";
import { loadRumahView, sekarang } from "@/lib/server/data";
import { diputuskanSistem, lamaTeks, macetRumah, ownerSummary } from "@/lib/workflow";
import { MacetList, TahapStepper } from "@/components/kerja/Tindak";
import { OVERALL_LABEL } from "@/lib/rules";
import { ProgressBar, SetupNotice, StatePill, STATE_STYLE, formatTanggal } from "@/components/kerja/ui";
import { ShareLink } from "@/components/kerja/ShareLink";

export const metadata = { title: "Detail rumah" };

export default function RumahPage(props: PageProps<"/ruang-kerja/rumah/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}>
      <Detail params={props.params} />
    </Suspense>
  );
}

async function Detail({ params }: { params: PageProps<"/ruang-kerja/rumah/[id]">["params"] }) {
  const session = await requireSession();
  if (!getStore()) return <SetupNotice what="penyimpanan" />;
  const { id } = await params;
  const data = await loadRumahView({ id });
  if (!data) notFound();
  const { view: r, history } = data;
  const labelOf = new Map(r.kolom.map((k) => [k.id, k.label]));
  const summary = ownerSummary(r);
  const now = await sekarang();
  const macet = macetRumah(r, now);
  const macetKolom = new Map(macet.filter((m) => m.kolomLabel).map((m) => [m.kolomLabel!, m]));

  return (
    <div className="animate-fade-up space-y-6">
      <Link href="/ruang-kerja" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-3 hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" /> Ringkasan
      </Link>

      <div className="rounded-3xl border border-concrete-200 bg-white p-5 shadow-soft sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-bold tracking-wide text-ink-3 uppercase">{r.kode}</p>
            <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Rumah {r.namaPemilik}</h1>
            <p className="mt-1 text-sm text-ink-3">
              {[r.lokasi, r.program, `kolom ${r.ukuranKolom} × ${r.ukuranKolom} cm`].filter(Boolean).join(" · ")}
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-extrabold text-ink">
              {r.hitung.BOLEH_COR}
              <span className="text-lg text-ink-3">/{r.kolom.length}</span>
            </p>
            <p className="text-xs font-semibold text-ink-3">kolom boleh dicor</p>
          </div>
        </div>
        <div className="mt-4">
          <ProgressBar rumah={r} />
        </div>
      </div>

      <section aria-labelledby="judul-tahap" className="space-y-3">
        <h2 id="judul-tahap" className="text-lg font-extrabold text-ink">Tahap</h2>
        <TahapStepper rumah={r} />
        {macet.length > 0 && <MacetList items={macet} role={session.role} showRumah={false} />}
      </section>

      {session.role === "tim" && (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-concrete-200 bg-white p-5 shadow-soft">
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              <HardHat className="size-4 text-brand" aria-hidden="true" /> Link untuk tukang
            </p>
            <p className="mt-1 text-sm text-ink-3">Tukang membuka link ini untuk memotret tiap kolom. Tanpa akun.</p>
            <div className="mt-3">
              <ShareLink
                path={`/t/${r.tokenTukang}`}
                label="Kirim ke tukang"
                waText={`Pak, ini link CekCor untuk rumah ${r.namaPemilik}. Sebelum mengecor, foto tiap kolom dengan kartu ukur lewat link ini: {link}`}
              />
            </div>
          </div>
          <div className="rounded-2xl border border-concrete-200 bg-white p-5 shadow-soft">
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              <FileText className="size-4 text-brand" aria-hidden="true" /> Laporan untuk pemilik
            </p>
            <p className="mt-1 text-sm text-ink-3">{summary}</p>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <ShareLink
                path={`/laporan/${r.tokenPemilik}`}
                waNumber={r.waPemilik}
                label="Kirim laporan"
                waText={`Rumah ${r.namaPemilik}, tahap kolom: ${summary} Catatan: pemeriksaan ini hanya untuk tulangan kolom, bukan penilaian keamanan bangunan secara keseluruhan. Lihat foto: {link}`}
              />
              <Link href={`/laporan/${r.tokenPemilik}`} className="text-sm font-semibold text-brand underline-offset-2 hover:underline">
                Lihat laporan
              </Link>
            </div>
          </div>
        </div>
      )}

      <section aria-labelledby="judul-kolom">
        <h2 id="judul-kolom" className="text-lg font-extrabold text-ink">Kolom</h2>
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {r.kolom.map((k) => {
            const m = macetKolom.get(k.label);
            const content = (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-extrabold text-ink">{k.label}</span>
                  {k.jumlahFoto > 0 && <span className="text-[11px] font-semibold text-ink-3">{k.jumlahFoto} foto</span>}
                </div>
                <StatePill state={k.state} className="mt-2" />
                {k.latest && <p className="mt-2 text-[11px] text-ink-3">{formatTanggal(k.latest.createdAt)}</p>}
                {k.latest?.catatanAhli && <p className="mt-1 line-clamp-2 text-xs text-ink-2">“{k.latest.catatanAhli}”</p>}
                {m && (
                  <p className="mt-2 flex w-fit items-center gap-1 rounded-full bg-warn-50 px-2 py-0.5 text-[11px] font-bold text-warn ring-1 ring-warn-100 ring-inset">
                    <AlertTriangle className="size-3" aria-hidden="true" />
                    {m.jenis === "MENUNGGU_AHLI" ? `Menunggu ${lamaTeks(m.jam)}` : `Belum difoto ulang ${lamaTeks(m.jam)}`}
                  </p>
                )}
              </>
            );
            const cls = `block h-full rounded-2xl border bg-white p-3 shadow-soft ${STATE_STYLE[k.state].border}`;
            return (
              <li key={k.id}>
                {session.role === "ahli" && (k.state === "MENUNGGU_AHLI" || k.otomatis) && k.latest ? (
                  <Link href={`/ruang-kerja/periksa/${k.latest.id}`} className={`${cls} hover:border-brand`}>
                    {content}
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-brand">
                      {k.otomatis ? "Tinjau (opsional)" : "Periksa"} <ArrowRight className="size-3.5" aria-hidden="true" />
                    </span>
                  </Link>
                ) : (
                  <div className={cls}>{content}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="judul-riwayat">
        <h2 id="judul-riwayat" className="text-lg font-extrabold text-ink">Riwayat foto</h2>
        {history.length === 0 ? (
          <p className="mt-3 rounded-2xl border border-concrete-200 bg-white p-5 text-sm text-ink-3">Belum ada foto yang dikirim tukang.</p>
        ) : (
          <ul className="mt-3 divide-y divide-concrete-100 overflow-hidden rounded-2xl border border-concrete-200 bg-white shadow-soft">
            {history.map((p) => (
              <li key={p.id} className="flex items-center gap-3 px-4 py-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/foto/${p.id}`} alt="" className="size-12 shrink-0 rounded-lg bg-concrete-100 object-cover" loading="lazy" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-bold text-ink">
                    Kolom {labelOf.get(p.kolomId) ?? "?"} · {formatTanggal(p.createdAt)}
                  </p>
                  <p className="text-xs text-ink-3">
                    Sistem: {OVERALL_LABEL[p.statusSistem].toLowerCase()}
                    {p.keputusan
                      ? ` · Ahli (${p.ahliNama}): ${p.keputusan === "BOLEH_COR" ? "boleh dicor" : "perlu perbaikan"}`
                      : diputuskanSistem(p)
                        ? " · dinilai otomatis, ahli opsional"
                        : " · menunggu tenaga ahli"}
                  </p>
                </div>
                {session.role === "ahli" && !p.keputusan && (
                  <Link href={`/ruang-kerja/periksa/${p.id}`} className="text-sm font-bold text-brand">
                    Periksa
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
