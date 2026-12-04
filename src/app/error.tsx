"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 items-center">
      <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
        <h1 className="text-2xl font-extrabold text-ink">Ada yang tidak beres</h1>
        <p className="mt-2 text-ink-3">Halaman gagal dimuat. Coba muat ulang.</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-600"
          >
            Coba lagi
          </button>
          <Link href="/" className="inline-flex h-11 items-center justify-center rounded-xl border border-concrete-300 px-5 text-sm font-bold text-ink hover:bg-concrete-50">
            Ke beranda
          </Link>
        </div>
      </div>
    </main>
  );
}
