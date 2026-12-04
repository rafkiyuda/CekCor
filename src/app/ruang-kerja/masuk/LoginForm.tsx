"use client";

import { useActionState, useState } from "react";
import { AlertCircle, Loader2, LogIn } from "lucide-react";
import { masuk } from "../actions";

const ROLES = [
  { value: "tim", label: "Tim pilot", hint: "Daftarkan rumah, bagikan link" },
  { value: "ahli", label: "Tenaga ahli", hint: "Konfirmasi hasil foto" },
] as const;

export function LoginForm() {
  const [state, action, pending] = useActionState(masuk, undefined);
  const [role, setRole] = useState<string>(state?.fields?.role || "tim");

  return (
    <form action={action} className="space-y-5">
      <h2 className="text-xl font-extrabold tracking-tight text-ink">Masuk</h2>
      <fieldset>
        <legend className="text-sm font-bold text-ink">Peran</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {ROLES.map((r) => (
            <label
              key={r.value}
              className={`cursor-pointer rounded-xl border p-3 transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-brand ${
                role === r.value ? "border-brand bg-brand-50 ring-1 ring-brand" : "border-concrete-200 hover:border-concrete-400"
              }`}
            >
              <input type="radio" name="role" value={r.value} checked={role === r.value} onChange={() => setRole(r.value)} className="sr-only" />
              <span className="block text-sm font-bold text-ink">{r.label}</span>
              <span className="mt-0.5 block text-xs text-ink-3">{r.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="text-sm font-bold text-ink">Nama</span>
        <input
          name="nama"
          required
          minLength={2}
          maxLength={40}
          defaultValue={state?.fields?.nama}
          autoComplete="name"
          placeholder={role === "ahli" ? "Mis. Ir. Budi Santoso" : "Mis. Rafki"}
          className="mt-1.5 h-12 w-full rounded-xl border border-concrete-300 px-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
        <span className="mt-1 block text-xs text-concrete-500">Nama dicatat pada setiap keputusan.</span>
      </label>
      <label className="block">
        <span className="text-sm font-bold text-ink">Password</span>
        <input
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="mt-1.5 h-12 w-full rounded-xl border border-concrete-300 px-3 text-base outline-none focus:border-brand focus:ring-2 focus:ring-brand/20"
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
        disabled={pending}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-base font-bold text-white shadow-soft transition-colors hover:bg-brand-600 disabled:opacity-60"
      >
        {pending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <LogIn className="size-4" aria-hidden="true" />}
        Masuk
      </button>
    </form>
  );
}
