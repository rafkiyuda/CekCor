import type { Metadata } from "next";
import { authConfigured } from "@/lib/server/session";
import { SetupNotice } from "@/components/kerja/ui";
import { LoginForm } from "./LoginForm";

export const metadata: Metadata = { title: "Masuk" };

export default function MasukPage() {
  return (
    <div className="mx-auto grid max-w-4xl gap-6 md:grid-cols-[1fr_1.1fr] md:items-center">
      <div>
        <p className="text-sm font-bold tracking-wide text-brand uppercase">Ruang kerja pilot</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink">Pantau kolom tiap rumah sampai boleh dicor</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-3">
          Tim pilot mendaftarkan rumah dan membagikan link ke tukang. Tenaga ahli mengonfirmasi hasil foto. Pemilik rumah
          menerima laporan lewat WhatsApp.
        </p>
        <ul className="mt-5 space-y-2 text-sm text-ink-2">
          <li className="flex gap-2"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />Tukang tidak perlu akun, cukup buka link rumah.</li>
          <li className="flex gap-2"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />Pemilik membuka laporan tanpa login.</li>
          <li className="flex gap-2"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-brand" />Foto hanya bisa dibuka lewat link rumah atau oleh tim yang login.</li>
        </ul>
      </div>
      <div className="rounded-3xl border border-concrete-200 bg-white p-5 shadow-soft sm:p-7">
        {authConfigured() ? <LoginForm /> : <SetupNotice what="login" />}
      </div>
    </div>
  );
}
