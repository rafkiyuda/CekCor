import Link from "next/link";
import {
  ArrowRight,
  Camera,
  Cpu,
  ShieldCheck,
  Smartphone,
  BookOpenCheck,
  HardHat,
  Home as HomeIcon,
  Users,
  Landmark,
  ChevronDown,
  Download,
  ExternalLink,
  EyeOff,
  CheckCircle2,
  CircleHelp,
  Wrench,
  UserCheck,
  MessageCircle,
  LayoutDashboard,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PhoneMockup } from "@/components/PhoneMockup";
import { Reveal } from "@/components/Reveal";
import { HashLink } from "@/components/HashLink";
import { RebarIllustration } from "@/components/RebarIllustration";
import { SlotImage } from "@/components/SlotImage";
import { CRITERIA_TABLE, SOURCES } from "@/lib/criteria";
import { SAMPLES } from "@/lib/samples";

const STATS = [
  {
    value: "157",
    unit: "rumah",
    text: "dinilai di Palu setelah gempa 2018. Tidak ada satu pun yang sepenuhnya memenuhi standar; sengkang dipasang tiap 20–50 cm.",
    source: {
      label: "Build Change, 2018",
      href: "https://get.buildchange.org/wp-content/uploads/2019/04/2019-02-04-Central-Sulawesi-Earthquake-and-Tsunami-Reconnaissance-Report_External_reduced.pdf",
    },
  },
  {
    value: "1",
    unit: "dari 50",
    text: "rumah yang diaudit punya angkur atau sambungan besi yang benar. Sisanya tertutup beton tanpa ada yang tahu.",
    source: SOURCES.ahadian,
  },
  {
    value: "82%",
    unit: "rumah",
    text: "di Indonesia dibangun langsung oleh masyarakat, sering tanpa pengawas teknik di lokasi.",
    source: {
      label: "Kementerian PKP via BCA Sekuritas, 2025",
      href: "https://bcasekuritas.co.id/latest-news/news/kementerian-pkp-bsps-strategi-untuk-capai-program-3-juta-rumah",
    },
  },
];

const STEPS = [
  {
    icon: Camera,
    image: "cara-kerja-1-foto.webp",
    title: "Tukang memotret",
    text: "Tukang membuka link rumah di HP, menempel kartu ukur di samping besi, lalu memotret tiap kolom. Tanpa install aplikasi.",
  },
  {
    icon: Cpu,
    image: "cara-kerja-2-ukur.webp",
    title: "AI menandai, kode mengukur",
    text: "AI menandai letak sengkang dan sambungan. Kode membaca kotak 1 cm di kartu dan menghitung jaraknya. Tukang tinggal geser titik yang meleset.",
  },
  {
    icon: UserCheck,
    image: "cara-kerja-3-ahli.webp",
    title: "Ahli turun tangan saat ragu",
    text: "Hasil yang jelas langsung keluar: boleh dicor, atau perbaikan dengan catatan untuk tukang. Hanya yang dekat batas atau tak terlihat yang masuk antrean tenaga ahli, lengkap dengan foto bertanda.",
  },
  {
    icon: MessageCircle,
    image: "cara-kerja-4-laporan.webp",
    title: "Pemilik menerima laporan",
    text: "Pemilik rumah mendapat link laporan lewat WhatsApp: foto, status tiap kolom, dan siapa yang menilai: sistem atau tenaga ahli. Bisa dibuka tanpa akun.",
  },
];

const STATUSES = [
  {
    icon: CheckCircle2,
    title: "Memenuhi kriteria pemeriksaan",
    text: "Bagian yang terlihat sesuai kriteria, termasuk setelah memperhitungkan error ukur. Boleh lanjut ke tahap berikutnya.",
    tone: "border-ok-100 bg-ok-50 text-ok",
  },
  {
    icon: CircleHelp,
    title: "Perlu cek ahli",
    text: "Hasil ukur dekat batas atau foto kurang jelas. Minta fasilitator atau tenaga ahli memastikan langsung.",
    tone: "border-warn-100 bg-warn-50 text-warn",
  },
  {
    icon: Wrench,
    title: "Perlu perbaikan",
    text: "Jelas melewati batas, bahkan setelah memperhitungkan error ukur. CekCor menunjukkan bagian dan cara perbaikannya.",
    tone: "border-bad-100 bg-bad-50 text-bad",
  },
];

const AUDIENCE = [
  {
    icon: HardHat,
    image: "peran-tukang.webp",
    title: "Tukang",
    text: "Tahu yang kurang sebelum dicor, saat perbaikan masih murah dan cepat.",
  },
  {
    icon: HomeIcon,
    image: "peran-pemilik.webp",
    title: "Pemilik rumah",
    text: "Punya bukti bahwa besi kolom rumahnya sudah diperiksa, bukan hanya dijanjikan.",
  },
  {
    icon: Users,
    image: "peran-fasilitator.webp",
    title: "Fasilitator BSPS",
    text: "Foto kolom sebelum dicor sudah diwajibkan Juknis BSPS 2026. CekCor membantu menilainya lebih cepat.",
  },
  {
    icon: Landmark,
    image: "peran-bank.webp",
    title: "Bank dan penyalur dana",
    text: "Laporan pemeriksaan yang konsisten untuk mendukung keputusan pencairan bertahap.",
  },
];

const FAQ = [
  {
    q: "Apakah CekCor menggantikan pengawas atau tenaga ahli?",
    a: "Tidak. CekCor membantu memeriksa tulangan kolom yang terlihat di foto dan menandai bagian yang meragukan untuk dicek ahli. Mutu beton, tanah, pondasi, dinding, dan atap tidak dinilai.",
  },
  {
    q: "Kenapa harus pakai kartu ukur atau meteran?",
    a: "Foto tidak punya skala. Kartu ukur dengan kotak 1 cm memberi acuan sehingga jarak sengkang dan panjang sambungan bisa dihitung dalam cm. Tanpa acuan, CekCor akan meminta foto ulang.",
  },
  {
    q: "Dari mana angka kriterianya?",
    a: "Dari Buku Saku Rumah Layak Huni 2025 (Kementerian PKP), pedoman Teddy Boen, dan pedoman internasional confined masonry. Toleransi konstruksi diusulkan dari ACI 117 yang dirujuk SNI 6880:2016. Semua angka masih menunggu konfirmasi dosen Teknik Sipil.",
  },
  {
    q: "Kenapa ada status perlu cek ahli?",
    a: "Setiap alat ukur punya error. Kalau hasil ukur terlalu dekat dengan batas, CekCor tidak memaksakan lolos atau gagal. Lebih aman bertanya ke ahli daripada salah meloloskan.",
  },
  {
    q: "Apakah foto saya disimpan?",
    a: "Di cek cepat, tidak: foto dikecilkan di HP, dianalisis, lalu dibuang. Di program pilot, foto kolom disimpan supaya tenaga ahli bisa mengonfirmasi dan pemilik bisa melihat laporannya. Foto itu tidak publik: hanya bisa dibuka lewat link rumah tersebut atau oleh tim yang login.",
  },
  {
    q: "Apakah akurasinya sudah teruji?",
    a: "Belum di lapangan. Skala dari kartu ukur sudah diuji pada gambar buatan dengan selisih di bawah 2%. Batas error ukur yang dipakai sekarang masih dari simulasi dan akan diganti hasil uji banding dengan meteran pada 30–50 foto sebelum pilot.",
  },
  {
    q: "Apa yang dikerjakan AI dan apa yang dikerjakan program?",
    a: "AI membaca foto: menandai letak sengkang dan sambungan, menghitung besi, membaca diameter dan bentuk kait. Jarak dalam cm dihitung program dari kotak 1 cm di kartu ukur, setelah tukang memastikan titiknya pas. Lolos atau tidaknya ditentukan aturan tetap.",
  },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="isi" className="flex-1">
        {/* HERO */}
        <section className="relative overflow-hidden">
          <div className="bg-blueprint absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pt-10 pb-16 sm:px-6 md:grid-cols-[1.15fr_1fr] md:pt-16 md:pb-24">
            <div className="animate-fade-up">
              <p className="inline-flex items-center gap-2 rounded-full border border-concrete-200 bg-white px-3 py-1 text-xs font-semibold text-ink-3 shadow-soft">
                <span className="size-1.5 rounded-full bg-brand" aria-hidden="true" />
                Untuk rumah swadaya · BTN Housingpreneur Batch 3
              </p>
              <h1 className="mt-5 text-[2.35rem] leading-[1.08] font-extrabold tracking-tight text-ink sm:text-5xl md:text-[3.4rem]">
                Cek besi kolom <span className="text-accent">sebelum dicor.</span> Cukup dari foto.
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-3 sm:text-lg">
                Begitu beton dicor, kesalahan tulangan tidak terlihat lagi. CekCor membaca foto tulangan kolom dan
                memberi tahu tukang mana yang sudah sesuai, mana yang perlu diperbaiki, dan kapan perlu ahli.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/cek"
                  className="group inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-base font-bold text-white shadow-soft transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                >
                  Cek kolom sekarang
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
                <HashLink
                  href="/cek#contoh"
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-concrete-300 bg-white px-6 text-base font-bold text-ink transition-colors hover:border-ink-3 hover:bg-concrete-50"
                >
                  Lihat contoh hasil
                </HashLink>
              </div>
              <ul className="mt-8 grid gap-3 text-sm text-ink-3 sm:grid-cols-3">
                {[
                  { icon: BookOpenCheck, text: "Kriteria dari pedoman resmi" },
                  { icon: EyeOff, text: "Foto tidak publik" },
                  { icon: Smartphone, text: "Cukup pakai HP" },
                ].map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-2">
                    <Icon className="size-4 shrink-0 text-brand" aria-hidden="true" />
                    {text}
                  </li>
                ))}
              </ul>
            </div>
            <div className="animate-fade-up [animation-delay:150ms]">
              <PhoneMockup />
            </div>
          </div>
        </section>

        {/* MASALAH */}
        <section id="masalah" className="relative scroll-mt-16 overflow-hidden bg-ink text-white">
          <div className="bg-blueprint-dark absolute inset-0 opacity-60" />
          <div className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <Reveal className="max-w-2xl">
              <p className="text-sm font-bold tracking-wide text-brand-300 uppercase">Masalahnya</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Kesalahan tulangan terkubur di dalam beton
              </h2>
              <p className="mt-4 text-base leading-relaxed text-concrete-300 sm:text-lg">
                Sengkang terlalu jarang, kait tidak ditekuk 135°, sambungan terlalu pendek. Kesalahan yang sama muncul
                lagi di setiap gempa, dan baru ketahuan saat rumah sudah rusak.
              </p>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {STATS.map((s, i) => (
                <Reveal key={s.value + s.unit} delay={i * 90} as="article" className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm">
                  <p className="flex items-baseline gap-2">
                    <span className="text-5xl font-extrabold tracking-tight text-white">{s.value}</span>
                    <span className="text-base font-bold text-brand-300">{s.unit}</span>
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-concrete-300">{s.text}</p>
                  <a
                    href={s.source.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-concrete-400 underline-offset-2 hover:text-white hover:underline"
                  >
                    {s.source.label}
                    <ExternalLink className="size-3" aria-hidden="true" />
                  </a>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-6 flex flex-col gap-4 rounded-2xl border border-brand-300/30 bg-brand-300/10 p-6 sm:flex-row sm:items-center">
              <ShieldCheck className="size-8 shrink-0 text-brand-300" aria-hidden="true" />
              <p className="text-sm leading-relaxed text-concrete-200 sm:text-base">
                <strong className="text-white">Sudah diwajibkan, tapi masih dinilai manual.</strong> Juknis BSPS 2026
                meminta foto kolom sebelum beton dicor, lengkap dengan alat ukur di foto. CekCor mengotomatiskan
                pemeriksaan yang sudah ada.{" "}
                <a
                  href={SOURCES.juknis.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold whitespace-nowrap text-brand-300 underline-offset-2 hover:underline"
                >
                  Lihat juknis
                </a>
              </p>
            </Reveal>
          </div>
        </section>

        {/* CARA KERJA */}
        <section id="cara-kerja" className="scroll-mt-16">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold tracking-wide text-brand uppercase">Cara kerja</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Dari foto kolom sampai laporan pemilik
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-3">
                Empat pihak, satu alur. Tukang tidak perlu akun, tenaga ahli cukup memeriksa yang meragukan dari jauh, dan pemilik tahu kondisi
                besi rumahnya sebelum ditutup beton.
              </p>
            </Reveal>
            <ol className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {STEPS.map((s, i) => (
                <Reveal key={s.title} as="li" delay={i * 100} className="overflow-hidden rounded-2xl border border-concrete-200 bg-white shadow-soft">
                  <div className="relative">
                    <SlotImage name={s.image} alt={s.title} icon={s.icon} ratio="aspect-[16/10] sm:aspect-[4/3]" />
                    <span className="absolute top-3 left-3 inline-flex size-9 items-center justify-center rounded-full bg-white text-base font-extrabold text-brand shadow-soft">
                      {i + 1}
                    </span>
                  </div>
                  <div className="p-5">
                    <h3 className="text-lg font-bold text-ink">{s.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-3">{s.text}</p>
                  </div>
                </Reveal>
              ))}
            </ol>

            <Reveal className="mt-8 flex flex-col items-center justify-center gap-3 text-center sm:flex-row">
              <Link
                href="/cek"
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-soft transition-colors hover:bg-brand-600"
              >
                <Camera className="size-4" aria-hidden="true" />
                Coba cek satu kolom
              </Link>
              <Link
                href="/ruang-kerja"
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-concrete-300 bg-white px-5 text-sm font-bold text-ink transition-colors hover:border-ink-3"
              >
                <LayoutDashboard className="size-4" aria-hidden="true" />
                Ruang kerja tim pilot
              </Link>
            </Reveal>

            <Reveal className="mt-12 grid items-center gap-8 overflow-hidden rounded-3xl border border-concrete-200 bg-concrete-50 p-6 sm:p-10 md:grid-cols-[1fr_1.2fr]">
              <div className="flex justify-center gap-4">
                {SAMPLES.slice(0, 2).map((s) => (
                  <figure key={s.id} className="w-36 rounded-2xl bg-white p-3 shadow-soft ring-1 ring-concrete-200 sm:w-40">
                    <RebarIllustration scene={s.scene} className="mx-auto h-44 w-auto" title={`Ilustrasi ${s.title}`} />
                    <figcaption className="mt-2 text-center text-xs font-semibold text-ink-3">{s.title}</figcaption>
                  </figure>
                ))}
              </div>
              <div>
                <h3 className="text-2xl font-extrabold tracking-tight text-ink">Kartu ukur: penggaris di dalam foto</h3>
                <p className="mt-3 text-base leading-relaxed text-ink-3">
                  Kartu kotak-kotak hitam-putih 10 cm ini ditempel di samping besi. Program menghitung kotak-kotaknya untuk tahu
                  berapa piksel per cm, jadi jarak sengkang dihitung, bukan ditebak AI. Cetak di kertas A4 dengan skala 100%.
                </p>
                <a
                  href="/kartu-ukur-cekcor.svg"
                  download
                  className="mt-6 inline-flex h-11 items-center gap-2 rounded-xl bg-ink px-5 text-sm font-bold text-white transition-colors hover:bg-ink-2"
                >
                  <Download className="size-4" aria-hidden="true" />
                  Unduh kartu ukur
                </a>
              </div>
            </Reveal>
          </div>
        </section>

        {/* STATUS */}
        <section className="border-y border-concrete-200 bg-concrete-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-20">
            <Reveal className="max-w-2xl">
              <p className="text-sm font-bold tracking-wide text-brand uppercase">Hasilnya jelas</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Tiga status, tanpa istilah membingungkan
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-3">
                CekCor tidak pernah bilang &ldquo;rumah aman&rdquo;. Yang dinilai hanya tulangan kolom yang terlihat di
                foto, dan error ukur selalu ikut dihitung.
              </p>
            </Reveal>
            <div className="mt-10 grid gap-4 md:grid-cols-3">
              {STATUSES.map((s, i) => (
                <Reveal key={s.title} delay={i * 90} as="article" className={`rounded-2xl border p-6 ${s.tone}`}>
                  <s.icon className="size-7" aria-hidden="true" />
                  <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-3">{s.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* KRITERIA */}
        <section id="kriteria" className="scroll-mt-16">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <Reveal className="max-w-2xl">
              <p className="text-sm font-bold tracking-wide text-brand uppercase">Kriteria</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Setiap angka ada sumbernya
              </h2>
              <p className="mt-4 text-base leading-relaxed text-ink-3">
                Untuk kolom praktis rumah 1 lantai. Kriteria dan toleransi ini usulan tim dan sedang dikonfirmasi ke dosen
                Teknik Sipil.
              </p>
            </Reveal>

            {/* Tabel untuk layar lebar */}
            <Reveal className="mt-10 hidden overflow-hidden rounded-2xl border border-concrete-200 shadow-soft md:block">
              <table className="w-full text-left text-sm">
                <thead className="bg-concrete-50 text-xs tracking-wide text-concrete-600 uppercase">
                  <tr>
                    <th scope="col" className="px-5 py-3 font-bold">Yang dicek</th>
                    <th scope="col" className="px-5 py-3 font-bold">Kriteria</th>
                    <th scope="col" className="px-5 py-3 font-bold">Toleransi konstruksi</th>
                    <th scope="col" className="px-5 py-3 font-bold">Sumber</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-concrete-100">
                  {CRITERIA_TABLE.map((r) => (
                    <tr key={r.item} className="align-top">
                      <th scope="row" className="px-5 py-4 font-bold text-ink">
                        {r.item}
                        {!r.checkedFromPhoto && (
                          <span className="mt-1 block text-xs font-medium text-concrete-500">Belum dari foto</span>
                        )}
                      </th>
                      <td className="px-5 py-4 text-ink-2">{r.criterion}</td>
                      <td className="px-5 py-4 text-ink-3">{r.tolerance}</td>
                      <td className="px-5 py-4">
                        <ul className="space-y-1">
                          {r.sources.map((s) => (
                            <li key={s.label}>
                              <a
                                href={s.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-medium text-ink-3 underline decoration-concrete-300 underline-offset-2 hover:text-brand-600 hover:decoration-brand"
                              >
                                {s.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Reveal>

            {/* Kartu untuk HP */}
            <ul className="mt-8 space-y-3 md:hidden">
              {CRITERIA_TABLE.map((r) => (
                <li key={r.item}>
                  <details className="group rounded-2xl border border-concrete-200 bg-white shadow-soft open:ring-1 open:ring-brand/30">
                    <summary className="flex cursor-pointer items-center justify-between gap-3 px-4 py-4">
                      <span>
                        <span className="block text-sm font-bold text-ink">{r.item}</span>
                        <span className="mt-0.5 block text-sm text-ink-3">{r.criterion}</span>
                      </span>
                      <ChevronDown className="size-5 shrink-0 text-concrete-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="border-t border-concrete-100 px-4 py-3 text-sm">
                      <p className="text-ink-3">
                        <span className="font-semibold text-ink-2">Toleransi: </span>
                        {r.tolerance}
                      </p>
                      {!r.checkedFromPhoto && <p className="mt-1 text-xs text-concrete-500">Belum dinilai dari foto.</p>}
                      <ul className="mt-2 space-y-1">
                        {r.sources.map((s) => (
                          <li key={s.label}>
                            <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-xs font-medium text-ink-3 underline underline-offset-2">
                              {s.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* UNTUK SIAPA */}
        <section id="untuk-siapa" className="scroll-mt-16 bg-concrete-50">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:py-24">
            <Reveal className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-bold tracking-wide text-brand uppercase">Untuk siapa</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Satu foto, berguna untuk semua pihak
              </h2>
            </Reveal>
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {AUDIENCE.map((a, i) => (
                <Reveal key={a.title} delay={i * 80} as="article" className="overflow-hidden rounded-2xl border border-concrete-200 bg-white shadow-soft transition-transform hover:-translate-y-0.5">
                  <SlotImage name={a.image} alt={a.title} icon={a.icon} ratio="aspect-square" tone="ink" />
                  <div className="p-5">
                    <h3 className="text-base font-bold text-ink">{a.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-3">{a.text}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-16">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 md:grid-cols-[1fr_1.6fr] md:py-24">
            <Reveal>
              <p className="text-sm font-bold tracking-wide text-brand uppercase">FAQ</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">Yang sering ditanyakan</h2>
              <p className="mt-4 text-base leading-relaxed text-ink-3">
                CekCor masih prototipe. Kami jujur soal apa yang sudah dan belum bisa.
              </p>
            </Reveal>
            <div className="space-y-3">
              {FAQ.map((f) => (
                <details key={f.q} className="group rounded-2xl border border-concrete-200 bg-white px-5 open:shadow-soft">
                  <summary className="flex cursor-pointer items-center justify-between gap-4 py-4 text-left text-base font-bold text-ink">
                    {f.q}
                    <ChevronDown className="size-5 shrink-0 text-concrete-500 transition-transform group-open:rotate-180" aria-hidden="true" />
                  </summary>
                  <p className="pb-5 text-sm leading-relaxed text-ink-3">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-4 pb-16 sm:px-6 md:pb-24">
          <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-ink px-6 py-12 text-center text-white sm:px-12 md:py-16">
            <div className="bg-blueprint-dark absolute inset-0" />
            <div className="absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full bg-brand/40 blur-3xl" />
            <div className="relative">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Sebelum dicor, cek dulu.</h2>
              <p className="mx-auto mt-3 max-w-xl text-base text-concrete-300">
                Siapkan kartu ukur atau meteran, foto kolomnya, dan lihat hasilnya dalam hitungan detik.
              </p>
              <Link
                href="/cek"
                className="mt-8 inline-flex h-12 animate-pulse-ring items-center gap-2 rounded-xl bg-white px-7 text-base font-bold text-brand-600 transition-colors hover:bg-brand-50"
              >
                Mulai cek kolom
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
