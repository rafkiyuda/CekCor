import Link from "next/link";
import { AlertTriangle, Check, ChevronRight } from "lucide-react";
import { macetTeks, type Macet, type RumahView, type Tahap, tahapRumah } from "@/lib/workflow";

/** Tujuan klik sebuah peringatan: ahli langsung ke halaman periksa, selain itu ke rumahnya. */
export function macetHref(m: Macet, role: "tim" | "ahli"): string {
  if (role === "ahli" && m.jenis === "MENUNGGU_AHLI" && m.pemeriksaanId) return `/ruang-kerja/periksa/${m.pemeriksaanId}`;
  return `/ruang-kerja/rumah/${m.rumahId}`;
}

export function MacetList({
  items,
  role,
  showRumah = true,
  className = "",
}: {
  items: Macet[];
  role: "tim" | "ahli";
  showRumah?: boolean;
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <ul className={`divide-y divide-warn-100 overflow-hidden rounded-2xl border border-warn-100 bg-warn-50 ${className}`}>
      {items.map((m) => (
        <li key={`${m.jenis}-${m.rumahId}-${m.kolomLabel ?? ""}`}>
          <Link href={macetHref(m, role)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-warn-100/60">
            <AlertTriangle className="size-4 shrink-0 text-warn" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="font-semibold text-ink">{macetTeks(m)}</span>
              {showRumah && (
                <span className="text-ink-3">
                  {" "}
                  · Rumah {m.namaPemilik} ({m.kode})
                </span>
              )}
            </span>
            <ChevronRight className="size-4 shrink-0 text-warn" aria-hidden="true" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Empat tahap satu rumah: difoto → dinilai sistem/ahli → boleh dicor → laporan pemilik. */
export function TahapStepper({ rumah }: { rumah: RumahView }) {
  const tahap = tahapRumah(rumah);
  const aktif = tahap.findIndex((t) => !t.selesai);
  return (
    <ol className="grid gap-3 sm:grid-cols-4" aria-label="Tahap pemeriksaan rumah">
      {tahap.map((t, i) => (
        <TahapItem key={t.key} t={t} i={i} state={t.selesai ? "selesai" : i === aktif ? "aktif" : "nanti"} />
      ))}
    </ol>
  );
}

function TahapItem({ t, i, state }: { t: Tahap; i: number; state: "selesai" | "aktif" | "nanti" }) {
  const pct = t.total ? Math.round((t.done / t.total) * 100) : 0;
  const ring =
    state === "selesai"
      ? "border-ok-100 bg-ok-50"
      : state === "aktif"
        ? "border-brand-100 bg-brand-50"
        : "border-concrete-200 bg-white";
  const dot =
    state === "selesai" ? "bg-ok text-white" : state === "aktif" ? "bg-brand text-white" : "bg-concrete-100 text-concrete-500";
  const bar = state === "selesai" ? "bg-ok" : state === "aktif" ? "bg-brand" : "bg-concrete-300";
  return (
    <li className={`rounded-2xl border p-3 ${ring}`} aria-current={state === "aktif" ? "step" : undefined}>
      <div className="flex items-center gap-2">
        <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-extrabold ${dot}`}>
          {state === "selesai" ? <Check className="size-3.5" aria-hidden="true" /> : i + 1}
        </span>
        <span className="text-sm font-bold text-ink">{t.label}</span>
      </div>
      <p className={`mt-2 text-xs font-semibold ${state === "selesai" ? "text-ok" : "text-ink-3"}`}>{t.keterangan}</p>
      {t.key !== "LAPORAN" && (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-concrete-100">
          <span className={`block h-full ${bar}`} style={{ width: `${pct}%` }} />
        </div>
      )}
    </li>
  );
}
