import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { requireSession } from "@/lib/server/session";
import { RumahForm } from "./RumahForm";

export const metadata = { title: "Daftarkan rumah" };

async function Guard() {
  await requireSession(["tim"]);
  return <RumahForm />;
}

export default function RumahBaruPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <Link href="/ruang-kerja" className="inline-flex items-center gap-1.5 text-sm font-semibold text-ink-3 hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden="true" /> Ringkasan
      </Link>
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Daftarkan rumah</h1>
      <p className="mt-1 text-sm leading-relaxed text-ink-3">
        Setelah disimpan, kamu dapat dua link: link untuk tukang memotret kolom, dan link laporan untuk pemilik rumah.
      </p>
      <div className="mt-6 rounded-3xl border border-concrete-200 bg-white p-5 shadow-soft sm:p-7">
        <Suspense fallback={<div className="h-96 animate-pulse rounded-2xl bg-concrete-50" />}>
          <Guard />
        </Suspense>
      </div>
    </div>
  );
}
