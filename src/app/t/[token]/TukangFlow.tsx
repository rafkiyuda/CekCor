"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Camera, CheckCircle2, ChevronRight, RefreshCw } from "lucide-react";
import type { ColumnSize } from "@/lib/criteria";
import type { KolomState } from "@/lib/workflow";
import { CekFlow } from "@/components/cek/CekFlow";
import { StatePill } from "@/components/kerja/ui";

export type TukangKolom = {
  id: string;
  label: string;
  state: KolomState;
  catatan: string | null;
  ahli: string | null;
  fotoId: string | null;
};

type Props = {
  token: string;
  rumah: { namaPemilik: string; kode: string; ukuranKolom: ColumnSize; lokasi: string };
  kolom: TukangKolom[];
  hitung: Record<KolomState, number>;
  tipImages: Record<string, string | null>;
};

const ACTION: Record<KolomState, string> = {
  BELUM: "Foto kolom ini",
  PERBAIKAN: "Foto ulang setelah diperbaiki",
  MENUNGGU_AHLI: "Kirim foto baru",
  BOLEH_COR: "Sudah boleh dicor",
};

export function TukangFlow({ token, rumah, kolom, hitung, tipImages }: Props) {
  const router = useRouter();
  const [active, setActive] = useState<TukangKolom | null>(null);
  const [sentLabel, setSentLabel] = useState<string | null>(null);
  const [refreshing, startRefresh] = useTransition();

  const refresh = () => startRefresh(() => router.refresh());

  if (active) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setActive(null)}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-3 hover:text-ink"
        >
          <ArrowLeft className="size-4" aria-hidden="true" /> Daftar kolom
        </button>
        <CekFlow
          key={active.id}
          tipImages={tipImages}
          submit={{
            token,
            kolomId: active.id,
            kolomLabel: active.label,
            columnSize: rumah.ukuranKolom,
            onSent: () => {
              setSentLabel(active.label);
              setActive(null);
              window.scrollTo({ top: 0 });
              refresh();
            },
            onCancel: () => setActive(null),
          }}
        />
      </div>
    );
  }

  const total = kolom.length;
  return (
    <div className="mx-auto max-w-3xl animate-fade-up">
      <p className="text-xs font-bold tracking-wide text-brand uppercase">{rumah.kode}</p>
      <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Rumah {rumah.namaPemilik}</h1>
      <p className="mt-1 text-sm text-ink-3">
        {rumah.lokasi ? `${rumah.lokasi} · ` : ""}Kolom {rumah.ukuranKolom} × {rumah.ukuranKolom} cm
      </p>

      {sentLabel && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-ok-100 bg-ok-50 p-4 text-sm text-ok" role="status">
          <CheckCircle2 className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p>
            <span className="font-bold">Foto kolom {sentLabel} terkirim.</span>{" "}
            <span className="text-ink-2">Lihat status kolomnya di bawah. Cor hanya kalau statusnya &quot;Boleh dicor&quot;; kalau &quot;Menunggu tenaga ahli&quot;, buka lagi link ini nanti.</span>
          </p>
        </div>
      )}

      <div className="mt-5 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-2xl bg-ok-50 p-3">
          <p className="text-2xl font-extrabold text-ok">{hitung.BOLEH_COR}</p>
          <p className="text-xs font-semibold text-ink-3">boleh dicor</p>
        </div>
        <div className="rounded-2xl bg-bad-50 p-3">
          <p className="text-2xl font-extrabold text-bad">{hitung.PERBAIKAN}</p>
          <p className="text-xs font-semibold text-ink-3">perlu perbaikan</p>
        </div>
        <div className="rounded-2xl bg-concrete-100 p-3">
          <p className="text-2xl font-extrabold text-ink">{hitung.BELUM + hitung.MENUNGGU_AHLI}</p>
          <p className="text-xs font-semibold text-ink-3">belum selesai</p>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h2 className="text-lg font-extrabold text-ink">
          Kolom <span className="text-ink-3">({total})</span>
        </h2>
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold text-ink-3 hover:bg-concrete-100 hover:text-ink disabled:opacity-50"
        >
          <RefreshCw className={`size-4 ${refreshing ? "animate-spin" : ""}`} aria-hidden="true" />
          Perbarui
        </button>
      </div>
      <ul className="mt-3 space-y-2">
        {kolom.map((k) => {
          const done = k.state === "BOLEH_COR";
          return (
            <li key={k.id}>
              <button
                type="button"
                disabled={done}
                onClick={() => {
                  setSentLabel(null);
                  setActive(k);
                }}
                className="flex w-full items-center gap-3 rounded-2xl border border-concrete-200 bg-white p-4 text-left shadow-soft transition-colors enabled:hover:border-brand/60 disabled:bg-concrete-50"
              >
                <span
                  className={`inline-flex size-12 shrink-0 items-center justify-center rounded-xl text-base font-extrabold ${
                    done ? "bg-ok-50 text-ok" : k.state === "PERBAIKAN" ? "bg-bad-50 text-bad" : "bg-brand-50 text-brand-700"
                  }`}
                >
                  {k.label}
                </span>
                <span className="min-w-0 flex-1">
                  <StatePill state={k.state} />
                  {k.catatan && (
                    <span className="mt-1.5 block text-sm text-ink-2">
                      <span className="font-semibold">{k.ahli ?? "Tenaga ahli"}:</span> {k.catatan}
                    </span>
                  )}
                  <span className={`mt-1 block text-sm font-bold ${done ? "text-ok" : "text-brand"}`}>{ACTION[k.state]}</span>
                </span>
                {done ? (
                  <CheckCircle2 className="size-5 shrink-0 text-ok" aria-hidden="true" />
                ) : k.state === "BELUM" || k.state === "PERBAIKAN" ? (
                  <Camera className="size-5 shrink-0 text-brand" aria-hidden="true" />
                ) : (
                  <ChevronRight className="size-5 shrink-0 text-ink-3" aria-hidden="true" />
                )}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-6 rounded-xl bg-concrete-100 px-4 py-3 text-xs leading-relaxed text-ink-3">
        Cor kolom hanya setelah statusnya &quot;Boleh dicor&quot;. Link ini khusus rumah {rumah.namaPemilik}; jangan dibagikan ke orang lain.
      </p>
    </div>
  );
}
