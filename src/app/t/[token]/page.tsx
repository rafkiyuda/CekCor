import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { getStore } from "@/lib/server/store";
import { loadRumahView } from "@/lib/server/data";
import { catatanSistem } from "@/lib/workflow";
import { SetupNotice } from "@/components/kerja/ui";
import { tipImageMap } from "@/lib/server/images";
import { TukangFlow, type TukangKolom } from "./TukangFlow";

export const metadata: Metadata = {
  title: "Foto kolom",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function TukangPage(props: PageProps<"/t/[token]">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-white">
      <header className="border-b border-concrete-200 bg-white">
        <div className="mx-auto flex h-14 max-w-3xl items-center px-4">
          <Logo className="h-7 w-auto" priority />
        </div>
      </header>
      <main id="isi" className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">
        <Suspense fallback={<div className="h-80 animate-pulse rounded-2xl bg-concrete-50" />}>
          <Content params={props.params} />
        </Suspense>
      </main>
    </div>
  );
}

async function Content({ params }: { params: PageProps<"/t/[token]">["params"] }) {
  if (!getStore()) return <SetupNotice what="penyimpanan" />;
  const { token } = await params;
  if (token.length < 10 || token.length > 64) notFound();
  const data = await loadRumahView({ tokenTukang: token });
  if (!data) notFound();
  const r = data.view;

  // Hanya data yang perlu ditampilkan ke tukang; token pemilik tidak ikut dikirim ke browser.
  const kolom: TukangKolom[] = r.kolom.map((k) => ({
    id: k.id,
    label: k.label,
    state: k.state,
    catatan: k.latest?.catatanAhli ?? (k.latest ? catatanSistem(k.latest) : null),
    ahli: k.latest?.catatanAhli ? k.latest.ahliNama : k.latest && catatanSistem(k.latest) ? "Catatan CekCor" : null,
    fotoId: k.latest?.id ?? null,
  }));

  return (
    <TukangFlow
      token={token}
      rumah={{ namaPemilik: r.namaPemilik, kode: r.kode, ukuranKolom: r.ukuranKolom, lokasi: r.lokasi }}
      kolom={kolom}
      hitung={r.hitung}
      tipImages={tipImageMap()}
    />
  );
}
