"use client";

import { useActionState, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Wrench } from "lucide-react";
import type { Overall } from "@/lib/rules";
import { putuskan } from "../../actions";

export function DecisionForm({ id, suggestion }: { id: string; suggestion: Overall }) {
  const [state, action, pending] = useActionState(putuskan, undefined);
  const [choice, setChoice] = useState<string>(state?.fields?.keputusan ?? "");

  const options = [
    { value: "BOLEH_COR", label: "Boleh dicor", icon: CheckCircle2, on: "border-ok bg-ok-50 ring-1 ring-ok text-ok" },
    { value: "PERBAIKAN", label: "Perlu perbaikan", icon: Wrench, on: "border-bad bg-bad-50 ring-1 ring-bad text-bad" },
  ];

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      <div>
        <p className="text-sm font-bold text-ink">Keputusan tenaga ahli</p>
        <p className="text-xs text-ink-3">
          {suggestion === "MEMENUHI"
            ? "Sistem mengusulkan memenuhi kriteria. Pastikan tanda di foto sudah pas."
            : suggestion === "PERBAIKAN"
              ? "Sistem menemukan bagian yang melewati batas."
              : "Ada bagian yang dekat batas atau tidak terbaca jelas. Keputusanmu yang menentukan."}
        </p>
      </div>
      <fieldset className="grid grid-cols-2 gap-2">
        <legend className="sr-only">Pilih keputusan</legend>
        {options.map((o) => (
          <label
            key={o.value}
            className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border p-3 text-sm font-bold transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${
              choice === o.value ? o.on : "border-concrete-200 text-ink hover:border-concrete-400"
            }`}
          >
            <input type="radio" name="keputusan" value={o.value} checked={choice === o.value} onChange={() => setChoice(o.value)} className="sr-only" />
            <o.icon className="size-4" aria-hidden="true" />
            {o.label}
          </label>
        ))}
      </fieldset>
      <label className="block">
        <span className="text-sm font-bold text-ink">
          Catatan untuk tukang {choice === "PERBAIKAN" ? "" : <span className="font-normal text-ink-3">(opsional)</span>}
        </span>
        <textarea
          name="catatan"
          rows={3}
          maxLength={500}
          defaultValue={state?.fields?.catatan}
          placeholder={choice === "PERBAIKAN" ? "Mis. Sengkang no. 3 dan 4 jaraknya 22 cm. Tambah 1 sengkang di antaranya, lalu foto ulang." : "Mis. Sudah sesuai."}
          className="mt-1.5 w-full rounded-xl border border-concrete-300 px-3 py-2.5 text-sm outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </label>
      {state?.error && (
        <p className="flex items-start gap-2 rounded-xl bg-bad-50 px-3 py-2.5 text-sm font-medium text-bad" role="alert">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || !choice}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-ink text-base font-bold text-white hover:bg-ink-2 disabled:opacity-50"
      >
        {pending && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
        Simpan keputusan
      </button>
    </form>
  );
}
