"use client";

import { useState } from "react";
import { Share2, Printer, RotateCcw, Copy, Check, Info, Lightbulb, TriangleAlert, Ruler, Sparkles } from "lucide-react";
import type { Report } from "@/lib/rules";
import { OVERALL_LABEL, reportToText } from "@/lib/rules";
import { STATUS_STYLE, StatusPill } from "@/components/Status";

type Props = {
  report: Report;
  source: "ai" | "contoh";
  imageUrl?: string;
  sampleTitle?: string;
  onReset: () => void;
};

export function ResultView({ report, source, imageUrl, sampleTitle, onReset }: Props) {
  const [copied, setCopied] = useState(false);
  const overall = STATUS_STYLE[report.overall];
  const OverallIcon = overall.icon;
  const text = reportToText(report);
  const waHref = `https://wa.me/?text=${encodeURIComponent(text)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="animate-fade-up">
      {source === "contoh" && (
        <p className="no-print mb-4 inline-flex items-center gap-2 rounded-full bg-concrete-100 px-3 py-1 text-xs font-semibold text-ink-3">
          <Info className="size-3.5" aria-hidden="true" />
          Contoh ilustrasi{sampleTitle ? `: ${sampleTitle}` : ""}. Hasil baca AI ditulis manual, pengukuran dan penilaiannya asli.
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,320px)_1fr]">
        <div className="overflow-hidden rounded-2xl border border-concrete-200 bg-concrete-50">
          {imageUrl && (
            // Foto dari HP pengguna (blob URL lokal), jadi tidak lewat next/image.
            // eslint-disable-next-line @next/next/no-img-element
            <img src={imageUrl} alt="Foto tulangan kolom yang diperiksa" className="max-h-[420px] w-full bg-white object-contain" />
          )}
          <div className="space-y-0.5 border-t border-concrete-200 bg-white px-4 py-2 text-xs text-concrete-600">
            <p>Kolom {report.columnSize} × {report.columnSize} cm</p>
            {report.scale.method && (
              <p>
                Skala: {report.scale.method === "otomatis" ? "otomatis dari kartu ukur" : "kalibrasi manual"}
                {report.scale.pxPerCm ? ` (1 cm = ${report.scale.pxPerCm.toLocaleString("id-ID", { maximumFractionDigits: 1 })} px)` : ""}
              </p>
            )}
          </div>
        </div>

        <div>
          <div className={`rounded-2xl border p-5 ${overall.panel}`} role="status" aria-live="polite">
            <div className="flex items-start gap-3">
              <OverallIcon className="mt-0.5 size-7 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs font-bold tracking-wide uppercase opacity-80">Hasil pemeriksaan</p>
                <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{OVERALL_LABEL[report.overall]}</h2>
                <p className="mt-1 text-sm leading-relaxed text-ink-2">{report.summary}</p>
              </div>
            </div>
          </div>

          {report.photoIssues.length > 0 && (
            <div className="mt-4 rounded-2xl border border-warn-100 bg-warn-50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-warn">
                <TriangleAlert className="size-4" aria-hidden="true" />
                Catatan foto
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-2">
                {report.photoIssues.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </div>
          )}

          {report.checks.length > 0 && (
            <ul className="mt-4 space-y-3">
              {report.checks.map((c) => (
                <li key={c.id} className="rounded-2xl border border-concrete-200 bg-white p-4 shadow-soft">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-ink">{c.title}</h3>
                      <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-concrete-500">
                        {c.basis === "ukur" ? (
                          <>
                            <Ruler className="size-3" aria-hidden="true" /> Diukur dari kartu, titik dicek pengguna
                          </>
                        ) : (
                          <>
                            <Sparkles className="size-3" aria-hidden="true" /> Dibaca AI dari foto
                          </>
                        )}
                      </p>
                    </div>
                    <StatusPill status={c.status} />
                  </div>
                  <dl className="mt-3 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-2">
                    <div>
                      <dt className="text-xs font-semibold text-concrete-500">Terukur</dt>
                      <dd className="font-semibold text-ink-2">{c.measured}</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-concrete-500">Kriteria</dt>
                      <dd className="text-ink-3">{c.limit}</dd>
                    </div>
                  </dl>
                  <p className="mt-3 border-t border-concrete-100 pt-3 text-sm leading-relaxed text-ink-3">{c.advice}</p>
                </li>
              ))}
            </ul>
          )}

          {report.recommendations.length > 0 && (
            <div className="mt-4 rounded-2xl border border-concrete-200 bg-concrete-50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-ink">
                <Lightbulb className="size-4 text-brand" aria-hidden="true" />
                Saran
              </p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-3">
                {report.recommendations.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {report.aiNote && (
            <p className="mt-4 text-xs leading-relaxed text-concrete-600">
              <span className="font-semibold">Catatan pembacaan foto: </span>
              {report.aiNote}
            </p>
          )}

          <p className="mt-4 rounded-xl bg-concrete-100 px-4 py-3 text-xs leading-relaxed text-ink-3">
            CekCor hanya memeriksa tulangan kolom yang terlihat di foto. Mutu beton, tanah, pondasi, dinding, dan atap
            tidak dinilai. Hasil ini bukan pengganti pemeriksaan tenaga ahli. Batas error ukur masih nilai sementara dari
            simulasi.
          </p>

          <div className="no-print mt-6 grid gap-3 sm:grid-cols-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1f9d55] px-5 text-sm font-bold text-white transition-colors hover:bg-[#188647]"
            >
              <Share2 className="size-4" aria-hidden="true" />
              Bagikan ke WhatsApp
            </a>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white transition-colors hover:bg-ink-2"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Cek foto lain
            </button>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-concrete-300 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-concrete-50"
            >
              {copied ? <Check className="size-4 text-ok" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
              {copied ? "Tersalin" : "Salin teks hasil"}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-concrete-300 bg-white px-5 text-sm font-semibold text-ink transition-colors hover:bg-concrete-50"
            >
              <Printer className="size-4" aria-hidden="true" />
              Cetak / simpan PDF
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
