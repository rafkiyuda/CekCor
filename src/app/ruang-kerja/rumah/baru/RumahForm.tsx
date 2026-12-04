"use client";

import { useActionState } from "react";
import { AlertCircle, Loader2, Save } from "lucide-react";
import { COLUMN_SIZES } from "@/lib/criteria";
import { buatRumah } from "../../actions";

const input =
  "mt-1.5 h-12 w-full rounded-xl border border-concrete-300 px-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20";

export function RumahForm() {
  const [state, action, pending] = useActionState(buatRumah, undefined);
  const f = state?.fields ?? {};
  return (
    <form action={action} className="space-y-5">
      <label className="block">
        <span className="text-sm font-bold text-ink">Nama pemilik</span>
        <input name="namaPemilik" required minLength={2} maxLength={60} defaultValue={f.namaPemilik} placeholder="Mis. Bu Siti" className={input} />
        <span className="mt-1 block text-xs text-concrete-500">Cukup panggilan. Muncul di laporan pemilik.</span>
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold text-ink">Desa / lokasi singkat</span>
          <input name="lokasi" maxLength={80} defaultValue={f.lokasi} placeholder="Mis. Desa Sukamaju" className={input} />
        </label>
        <label className="block">
          <span className="text-sm font-bold text-ink">Program</span>
          <input name="program" maxLength={40} defaultValue={f.program} placeholder="Mis. BSPS 2026 / swadaya" className={input} />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-bold text-ink">Ukuran kolom</span>
          <select name="ukuranKolom" defaultValue={f.ukuranKolom || "15"} className={`${input} bg-white`}>
            {COLUMN_SIZES.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="text-sm font-bold text-ink">Jumlah kolom</span>
          <input name="jumlahKolom" type="number" inputMode="numeric" min={1} max={30} required defaultValue={f.jumlahKolom || "10"} className={input} />
          <span className="mt-1 block text-xs text-concrete-500">Rumah tipe 36 biasanya 8–12 kolom. Diberi nama K1, K2, dst.</span>
        </label>
      </div>
      <label className="block">
        <span className="text-sm font-bold text-ink">
          WhatsApp pemilik <span className="font-normal text-ink-3">(opsional)</span>
        </span>
        <input name="waPemilik" type="tel" inputMode="tel" maxLength={20} defaultValue={f.waPemilik} placeholder="0812 3456 7890" className={input} />
        <span className="mt-1 block text-xs text-concrete-500">Untuk tombol kirim laporan. Isi hanya dengan izin pemilik.</span>
      </label>
      {state?.error && (
        <p className="flex items-start gap-2 rounded-xl bg-bad-50 px-3 py-2.5 text-sm font-medium text-bad" role="alert">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-base font-bold text-white shadow-soft hover:bg-brand-600 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Save className="size-4" aria-hidden="true" />}
        Simpan rumah
      </button>
    </form>
  );
}
