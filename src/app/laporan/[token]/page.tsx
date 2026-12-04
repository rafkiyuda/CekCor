import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Info, ShieldCheck } from "lucide-react";
import { Logo } from "@/components/Logo";
import { getStore } from "@/lib/server/store";
import { loadRumahView } from "@/lib/server/data";
import { BATAS_PEMERIKSAAN, KOLOM_STATE_LABEL, ownerSummary, type KolomState } from "@/lib/workflow";
import { CRITERIA, stirrupSpacingTolerance } from "@/lib/criteria";
import { MarkedPhoto, ProgressBar, SetupNotice, StatePill, formatTanggal } from "@/components/kerja/ui";

export const metadata: Metadata = {
  title: "Laporan pemeriksaan kolom",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

const MEANING: Record<KolomState, string> = {
  BOLEH_COR: "Tulangan yang terlihat di foto memenuhi kriteria pemeriksaan.",
  PERBAIKAN: "Ada bagian yang perlu dibetulkan tukang, lalu difoto ulang sebelum dicor.",
  MENUNGGU_AHLI: "Ada bagian yang perlu dipastikan tenaga ahli. Kolom belum boleh dicor.",
  BELUM: "Kolom ini belum difoto.",
};

export default function LaporanPage(props: PageProps<"/laporan/[token]">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-concrete-50">
      <header className="border-b border-concrete-200 bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center justify-between px-4">
          <Logo className="h-7 w-auto" priority />
          <span className="text-xs font-semibold text-ink-3">Laporan pemilik rumah</span>
        </div>
      </header>
      <main id="isi" className="mx-auto w-full max-w-3xl flex-1 px-4 py-6">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-white" />}>
          <Report params={props.params} />
        </Suspense>
      </main>
    </div>
  );
}

async function Report({ params }: { params: PageProps<"/laporan/[token]">["params"] }) {
  if (!getStore()) return <SetupNotice what="penyimpanan" />;
  const { token } = await params;
  if (token.length < 10 || token.length > 64) notFound();
  const data = await loadRumahView({ tokenPemilik: token });
  if (!data) notFound();
  const r = data.view;
  const limit = CRITERIA.maxStirrupSpacingCm + stirrupSpacingTolerance(r.ukuranKolom);
  const allDone = r.kolom.length > 0 && r.hitung.BOLEH_COR === r.kolom.length;
  const lastUpdate = data.history[0]?.diputuskanAt ?? data.history[0]?.createdAt;

  return (
    <div className="animate-fade-up space-y-5">
      <div className="rounded-3xl border border-concrete-200 bg-white p-5 shadow-soft sm:p-6">
        <p className="text-xs font-bold tracking-wide text-brand uppercase">Tahap kolom · {r.kode}</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Rumah {r.namaPemilik}</h1>
        <div className={`mt-4 flex items-start gap-3 rounded-2xl p-4 ${allDone ? "bg-ok-50 text-ok" : "bg-brand-50 text-brand-700"}`}>
          <ShieldCheck className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
          <p className="text-base font-bold leading-snug">{ownerSummary(r)}</p>
        </div>
        <div className="mt-4">
          <ProgressBar rumah={r} />
        </div>
        {lastUpdate && <p className="mt-3 text-xs text-ink-3">Terakhir diperbarui {formatTanggal(lastUpdate)} WIB</p>}
      </div>

      <section aria-labelledby="judul-kolom">
        <h2 id="judul-kolom" className="text-lg font-extrabold text-ink">Hasil tiap kolom</h2>
        <ul className="mt-3 space-y-3">
          {r.kolom.map((k) => (
            <li key={k.id} className="overflow-hidden rounded-2xl border border-concrete-200 bg-white shadow-soft">
              <div className="flex gap-4 p-4">
                {k.latest ? (
                  <a
                    href={`/api/foto/${k.latest.id}?akses=${encodeURIComponent(token)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-24 shrink-0 self-start overflow-hidden rounded-xl bg-concrete-100 sm:w-32"
                    aria-label={`Buka foto kolom ${k.label} ukuran penuh`}
                  >
                    <MarkedPhoto
                      src={`/api/foto/${k.latest.id}?akses=${encodeURIComponent(token)}`}
                      width={k.latest.fotoW}
                      height={k.latest.fotoH}
                      marks={k.latest.marks}
                      spacingsCm={[]}
                      lapCm={null}
                      limitCm={limit}
                      alt={`Foto tulangan kolom ${k.label}`}
                    />
                  </a>
                ) : (
                  <div className="flex h-32 w-24 shrink-0 items-center justify-center rounded-xl bg-concrete-100 text-center text-xs font-semibold text-concrete-500 sm:w-32">
                    Belum ada foto
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-lg font-extrabold text-ink">Kolom {k.label}</p>
                  <StatePill state={k.state} className="mt-1" />
                  <p className="mt-2 text-sm text-ink-3">{MEANING[k.state]}</p>
                  {(k.state === "BOLEH_COR" || k.state === "PERBAIKAN") && (
                    <p className="mt-1 text-xs font-semibold text-ink-2">
                      {k.otomatis ? "Dinilai otomatis oleh CekCor." : `Dikonfirmasi tenaga ahli${k.latest?.ahliNama ? ` (${k.latest.ahliNama})` : ""}.`}
                    </p>
                  )}
                  {k.pernahDiperbaiki > 0 && (
                    <p className="mt-1 text-xs font-semibold text-ink-2">Sempat diperbaiki {k.pernahDiperbaiki}×.</p>
                  )}
                  {k.latest?.catatanAhli && (
                    <p className="mt-2 rounded-lg bg-concrete-50 px-3 py-2 text-sm text-ink-2">
                      <span className="font-semibold">Tenaga ahli:</span> {k.latest.catatanAhli}
                    </p>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-concrete-200 bg-white p-4 text-sm text-ink-3 sm:p-5" aria-labelledby="judul-arti">
        <h2 id="judul-arti" className="flex items-center gap-2 font-bold text-ink">
          <Info className="size-4 text-brand" aria-hidden="true" /> Arti status
        </h2>
        <dl className="mt-2 space-y-1.5">
          {(Object.keys(MEANING) as KolomState[]).map((s) => (
            <div key={s}>
              <dt className="inline font-semibold text-ink-2">{KOLOM_STATE_LABEL[s]}: </dt>
              <dd className="inline">{MEANING[s]}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-3 rounded-xl bg-concrete-100 px-3 py-2.5 text-xs leading-relaxed">{BATAS_PEMERIKSAAN}</p>
      </section>
    </div>
  );
}
