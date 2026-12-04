import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { LogOut } from "lucide-react";
import { Logo } from "@/components/Logo";
import { getSession, ROLE_LABEL } from "@/lib/server/session";
import { keluar } from "./actions";

export const metadata: Metadata = {
  title: { default: "Ruang kerja", template: "%s · Ruang kerja CekCor" },
  robots: { index: false, follow: false },
};

async function UserMenu() {
  const s = await getSession();
  if (!s) return null;
  return (
    <div className="flex items-center gap-2">
      <span className="hidden text-right leading-tight sm:block">
        <span className="block text-sm font-bold text-ink">{s.nama}</span>
        <span className="block text-xs text-ink-3">{ROLE_LABEL[s.role]}</span>
      </span>
      <form action={keluar}>
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-concrete-300 bg-white px-3 text-sm font-semibold text-ink hover:bg-concrete-50"
        >
          <LogOut className="size-4" aria-hidden="true" />
          Keluar
        </button>
      </form>
    </div>
  );
}

export default function RuangKerjaLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-concrete-50">
      <header className="no-print sticky top-0 z-40 border-b border-concrete-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/ruang-kerja" className="rounded-lg focus-visible:outline-2 focus-visible:outline-brand">
              <Logo className="h-7 w-auto sm:h-8" priority />
              <span className="sr-only">Ringkasan ruang kerja</span>
            </Link>
            <span className="hidden rounded-full bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-700 sm:inline">
              Ruang kerja
            </span>
          </div>
          <Suspense fallback={<span className="h-10 w-24 animate-pulse rounded-xl bg-concrete-100" />}>
            <UserMenu />
          </Suspense>
        </div>
      </header>
      <main id="isi" className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
