import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft, Ruler, Sparkles } from "lucide-react";
import { requireSession } from "@/lib/server/session";
import { getStore } from "@/lib/server/store";
import { CRITERIA, stirrupSpacingTolerance } from "@/lib/criteria";
import { OVERALL_LABEL } from "@/lib/rules";
import { KEPUTUSAN_LABEL, statusOtomatis } from "@/lib/workflow";
import { STATUS_STYLE, StatusPill } from "@/components/Status";
import { MarkedPhoto, SetupNotice, formatTanggal } from "@/components/kerja/ui";
import { DecisionForm } from "./DecisionForm";

export const metadata = { title: "Periksa kolom" };

export default function PeriksaPage(props: PageProps<"/ruang-kerja/periksa/[id]">) {
  return (
    <Suspense fallback={<div className="h-[70vh] animate-pulse rounded-2xl bg-white" />}>
      <Review params={props.params} />
    </Suspense>
  );
}

async function Review({ params }: { params: PageProps<"/ruang-kerja/periksa/[id]">["params"] }) {
  const session = await requireSession();
  const store = getStore();
  if (!store) return <SetupNotice what="penyimpanan" />;
  const { id } = await params;
  const p = await store.getPemeriksaan(id);
  if (!p) notFound();
  const [rumah, kolom] = await Promise.all([store.getRumah(p.rumahId), store.listKolom([p.rumahId])]);
  if (!rumah) notFound();
  const label = kolom.find((k) => k.id === p.kolomId)?.label ?? "?";
  const r = p.report;
  const limit = CRITERIA.maxStirrupSpacingCm + stirrupSpacingTolerance(rumah.ukuranKolom);
  const overall = STATUS_STYLE[r.overall];
  const OverallIcon = overall.icon;

  return (
    <div className="animate-fade-up space-y-5">
      <Link href="/ruang-kerja#antrean" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-3 hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" /> Antrean
      </Link>
      <div>
        <p className="text-xs font-bold tracking-wide text-ink-3 uppercase">
          {rumah.kode} · dikirim {formatTanggal(p.createdAt)}
        </p>
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Rumah {rumah.namaPemilik} · Kolom {label}
        </h1>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div className="space-y-2">
          <div className="overflow-hidden rounded-2xl border border-concrete-200 bg-ink">
            <MarkedPhoto
              src={`/api/foto/${p.id}`}
              width={p.fotoW}
              height={p.fotoH}
              marks={p.marks}
              spacingsCm={p.measurement.spacingsCm}
              lapCm={p.measurement.lapCm}
              limitCm={limit}
              alt={`Foto kolom ${label} dengan tanda ukur`}
            />
          </div>
          <p className="text-xs text-ink-3">
            Titik biru: sengkang yang ditandai tukang. Garis merah: skala{" "}
            {p.measurement.scaleMethod === "manual" ? "kalibrasi manual" : "otomatis dari kartu ukur"}.
            {p.measurement.pxPerCm ? ` 1 cm = ${p.measurement.pxPerCm.toFixed(1)} px.` : ""}
          </p>
        </div>

        <div className="space-y-4">
          <div className={`rounded-2xl border p-4 ${overall.panel}`}>
            <div className="flex items-start gap-3">
              <OverallIcon className="mt-0.5 size-6 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold tracking-wide uppercase opacity-80">Usulan sistem</p>
                <p className="text-lg font-extrabold">{OVERALL_LABEL[r.overall]}</p>
                <p className="mt-0.5 text-sm text-ink-2">{r.summary}</p>
              </div>
            </div>
          </div>

          <ul className="divide-y divide-concrete-100 overflow-hidden rounded-2xl border border-concrete-200 bg-white">
            {r.checks.map((c) => (
              <li key={c.id} className="flex flex-wrap items-start justify-between gap-2 px-4 py-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">{c.title}</p>
                  <p className="text-sm text-ink-2">{c.measured}</p>
                  <p className="text-xs text-ink-3">{c.limit}</p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-concrete-500">
                    {c.basis === "ukur" ? <Ruler className="size-3" aria-hidden="true" /> : <Sparkles className="size-3" aria-hidden="true" />}
                    {c.basis === "ukur" ? "Diukur dari kartu" : "Dibaca AI"}
                  </p>
                </div>
                <StatusPill status={c.status} />
              </li>
            ))}
          </ul>

          {r.photoIssues.length > 0 && (
            <div className="rounded-2xl border border-warn-100 bg-warn-50 p-4 text-sm text-ink-2">
              <p className="font-bold text-warn">Catatan foto</p>
              <ul className="mt-1 list-disc pl-5">
                {r.photoIssues.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          {r.aiNote && <p className="text-xs text-ink-3">Catatan AI: {r.aiNote}</p>}

          <div className="rounded-2xl border border-concrete-200 bg-white p-4 shadow-soft sm:p-5">
            {p.keputusan ? (
              <div className="text-sm">
                <p className="font-bold text-ink">
                  Sudah diputuskan: {KEPUTUSAN_LABEL[p.keputusan]} oleh {p.ahliNama}
                </p>
                {p.diputuskanAt && <p className="text-ink-3">{formatTanggal(p.diputuskanAt)}</p>}
                {p.catatanAhli && <p className="mt-2 text-ink-2">“{p.catatanAhli}”</p>}
              </div>
            ) : session.role === "ahli" ? (
              <>
                {statusOtomatis(p) && (
                  <p className="mb-3 rounded-lg bg-concrete-50 px-3 py-2 text-sm text-ink-2">
                    Sistem sudah menilai: <span className="font-bold">{KEPUTUSAN_LABEL[statusOtomatis(p)!].toLowerCase()}</span>.
                    Tinjauan tenaga ahli opsional; keputusanmu akan menggantikan hasil otomatis.
                  </p>
                )}
                <DecisionForm id={p.id} suggestion={r.overall} />
              </>
            ) : statusOtomatis(p) ? (
              <p className="text-sm text-ink-3">
                Dinilai otomatis: {KEPUTUSAN_LABEL[statusOtomatis(p)!].toLowerCase()}. Tinjauan tenaga ahli opsional.
              </p>
            ) : (
              <p className="text-sm text-ink-3">Menunggu keputusan tenaga ahli.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
