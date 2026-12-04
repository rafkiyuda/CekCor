import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CekCor · Cek besi kolom sebelum dicor",
    template: "%s · CekCor",
  },
  description:
    "Tukang cukup foto tulangan kolom sebelum dicor. CekCor mengukur jumlah besi, jarak sengkang, kait, dan sambungan, lalu memberi status yang jelas.",
  applicationName: "CekCor",
  keywords: ["cek tulangan kolom", "kolom praktis", "sengkang", "rumah swadaya", "BSPS", "CekCor"],
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: "CekCor",
    title: "CekCor · Cek besi kolom sebelum dicor",
    description:
      "Foto tulangan kolom, CekCor mengukur dan memberi status: memenuhi kriteria, perlu cek ahli, atau perlu perbaikan.",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0e1a2b",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" className={`${jakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <noscript>
          <style>{`.reveal{opacity:1!important;transform:none!important}`}</style>
        </noscript>
        <a
          href="#isi"
          className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-sm font-bold text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Lewati ke isi
        </a>
        {children}
      </body>
    </html>
  );
}
