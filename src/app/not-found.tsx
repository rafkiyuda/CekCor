import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main id="isi" className="flex flex-1 items-center">
        <div className="mx-auto max-w-xl px-4 py-24 text-center sm:px-6">
          <p className="text-6xl font-extrabold text-brand">404</p>
          <h1 className="mt-4 text-2xl font-extrabold text-ink">Halaman tidak ditemukan</h1>
          <p className="mt-2 text-ink-3">Mungkin tautannya salah atau halamannya sudah dipindah.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/" className="inline-flex h-11 items-center justify-center rounded-xl bg-ink px-5 text-sm font-bold text-white hover:bg-ink-2">
              Ke beranda
            </Link>
            <Link href="/cek" className="inline-flex h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-brand-600">
              Cek kolom
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
