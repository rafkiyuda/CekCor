import { evaluate } from "@/lib/rules";
import { SAMPLES, idealMeasurement } from "@/lib/samples";
import { RebarIllustration } from "./RebarIllustration";
import { STATUS_STYLE } from "./Status";
import { OVERALL_LABEL } from "@/lib/rules";

/** Pratinjau hasil di layar HP untuk hero. Datanya dari contoh nyata alur penilaian. */
export function PhoneMockup() {
  const sample = SAMPLES[1]!;
  const report = evaluate(sample.extraction, idealMeasurement(sample.scene), 15);
  const overall = STATUS_STYLE[report.overall];
  const OverallIcon = overall.icon;
  const rows = report.checks.filter((c) => c.status !== "TIDAK_DINILAI").slice(0, 4);

  return (
    <div className="relative mx-auto w-[min(100%,300px)]">
      <div className="absolute -inset-6 -z-10 rounded-[3rem] bg-gradient-to-br from-brand/25 via-brand-100/40 to-transparent blur-2xl" />
      <div className="rounded-[2.4rem] bg-ink p-2.5 shadow-lift ring-1 ring-black/10">
        <div className="overflow-hidden rounded-[1.9rem] bg-white">
          <div className="flex items-center justify-between px-5 pt-3 pb-2 text-[10px] font-semibold text-ink-3">
            <span>09.41</span>
            <span className="h-4 w-16 rounded-full bg-ink" aria-hidden="true" />
            <span>100%</span>
          </div>
          <div className="px-4 pb-4">
            <p className="text-[11px] font-semibold tracking-wide text-concrete-500 uppercase">Hasil CekCor</p>
            <div className="relative mt-2 overflow-hidden rounded-2xl bg-concrete-50 ring-1 ring-concrete-200">
              <RebarIllustration
                scene={{ ...sample.scene, spacings: sample.scene.spacings.slice(0, 3) }}
                className="mx-auto h-44 w-auto py-1"
                annotateIndex={1}
              />
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute inset-x-0 h-1 animate-scan bg-gradient-to-r from-transparent via-brand to-transparent opacity-80" />
              </div>
            </div>
            <div className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 ${overall.panel}`}>
              <OverallIcon className="size-4 shrink-0" aria-hidden="true" />
              <span className="text-xs font-bold">{OVERALL_LABEL[report.overall]}</span>
            </div>
            <ul className="mt-2 space-y-1.5">
              {rows.map((c) => {
                const s = STATUS_STYLE[c.status];
                return (
                  <li key={c.id} className="flex items-center justify-between gap-2 rounded-lg bg-concrete-50 px-2.5 py-1.5">
                    <span className="truncate text-[11px] font-semibold text-ink-2">{c.title}</span>
                    <span className={`size-2 shrink-0 rounded-full ${s.dot}`} aria-hidden="true" />
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
