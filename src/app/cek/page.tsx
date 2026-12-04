import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CekFlow } from "@/components/cek/CekFlow";
import { tipImageMap } from "@/lib/server/images";

export const metadata: Metadata = {
  title: "Cek kolom",
  description: "Foto tulangan kolom sebelum dicor dan lihat hasil pemeriksaannya dalam hitungan detik.",
};

export default function CekPage() {
  return (
    <>
      <Navbar />
      <main id="isi" className="flex-1 bg-white">
        <div className="relative">
          <div className="bg-blueprint absolute inset-x-0 top-0 h-64 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
          <div className="relative mx-auto max-w-6xl px-4 pt-8 pb-16 sm:px-6 md:pt-12">
            <header className="no-print mb-8 max-w-2xl">
              <p className="text-sm font-bold tracking-wide text-brand uppercase">Cek kolom</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Periksa tulangan kolom sebelum dicor
              </h1>
              <p className="mt-3 text-base leading-relaxed text-ink-3">
                Satu foto untuk satu kolom. Hasilnya menunjukkan bagian yang sudah sesuai, yang perlu diperbaiki, dan
                yang perlu dicek ahli.
              </p>
            </header>
            <CekFlow tipImages={tipImageMap()} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
