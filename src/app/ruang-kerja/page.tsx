import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle, ArrowRight, Camera, CheckCircle2, ChevronRight, ClipboardList, Clock3, FileText, Home, ListTodo, Plus, Wrench } from "lucide-react";
import { requireSession, type Session } from "@/lib/server/session";
import { getStore } from "@/lib/server/store";
import { loadRumahViews, queueFrom, sekarang } from "@/lib/server/data";
import { STATUS_STYLE, StatusPill } from "@/components/Status";
import { OVERALL_LABEL } from "@/lib/rules";
import { ProgressBar, SetupNotice, formatTanggal } from "@/components/kerja/ui";
import { MacetList } from "@/components/kerja/Tindak";
import { BATAS_MACET_JAM, lamaTeks, macetRumah, macetSemua, macetTeks, type Macet, type RumahView } from "@/lib/workflow";

export const metadata = { title: "Ringkasan" };

export default function RingkasanPage(props: PageProps<"/ruang-kerja">) {
  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <Dashboard searchParams={props.searchParams} />
    </Suspense>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-4" aria-busy="true">
      <div className="h-9 w-64 animate-pulse rounded-lg bg-concrete-200" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-2xl bg-white" />
    </div>
  );
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/ruang-kerja">["searchParams"] }) {
  const session = await requireSession();
  if (!getStore()) return <SetupNotice what="penyimpanan" />;
  const [views, sp] = await Promise.all([loadRumahViews(), searchParams]);
  const queue = queueFrom(views);
  const now = await sekarang();
  const macet = macetSemua(views, now);
  const total = (k: "BOLEH_COR" | "PERBAIKAN" | "MENUNGGU_AHLI") => views.reduce((n, r) => n + r.hitung[k], 0);

  const stats = [
    { label: "Rumah dipantau", value: views.length, icon: Home, tone: "text-ink" },
    { label: "Menunggu tenaga ahli", value: total("MENUNGGU_AHLI"), icon: Clock3, tone: "text-brand" },
    { label: "Perlu perbaikan", value: total("PERBAIKAN"), icon: Wrench, tone: "text-bad" },
    { label: "Kolom boleh dicor", value: total("BOLEH_COR"), icon: CheckCircle2, tone: "text-ok" },
  ];

  return (
    <div className="animate-fade-up space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-ink-3">Halo, {session.nama}</p>
          <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Ringkasan pemeriksaan</h1>
        </div>
        {session.role === "tim" && (
          <Link
            href="/ruang-kerja/rumah/baru"
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white shadow-soft hover:bg-brand-600"
          >
            <Plus className="size-4" aria-hidden="true" />
            Daftarkan rumah
          </Link>
        )}
      </div>

      {sp.diputuskan === "1" && (
        <p className="rounded-xl bg-ok-50 px-4 py-3 text-sm font-semibold text-ok" role="status">
          Keputusan tersimpan. Tukang dan pemilik melihat statusnya di link masing-masing.
        </p>
      )}

      <TindakLanjut session={session} views={views} queue={queue} macet={macet} now={now} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-concrete-200 bg-white p-4 shadow-soft">
            <s.icon className={`size-5 ${s.tone}`} aria-hidden="true" />
            <p className={`mt-2 text-3xl font-extrabold tracking-tight ${s.tone}`}>{s.value}</p>
            <p className="text-xs font-semibold text-ink-3 sm:text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      <Queue session={session} queue={queue} now={now} />

      <section id="rumah" aria-labelledby="judul-rumah" className="scroll-mt-20">
        <h2 id="judul-rumah" className="text-lg font-extrabold text-ink">Rumah</h2>
        {views.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-dashed border-concrete-300 bg-white p-8 text-center">
            <Home className="mx-auto size-8 text-concrete-400" aria-hidden="true" />
            <p className="mt-2 font-bold text-ink">Belum ada rumah</p>
            <p className="mt-1 text-sm text-ink-3">
              {session.role === "tim" ? "Daftarkan rumah pertama, lalu kirim link-nya ke tukang." : "Tim pilot belum mendaftarkan rumah."}
            </p>
          </div>
        ) : (
          <ul className="mt-3 grid gap-3 md:grid-cols-2">
            {views.map((r) => {
              const peringatan = macetRumah(r, now);
              return (
              <li key={r.id}>
                <Link
                  href={`/ruang-kerja/rumah/${r.id}`}
                  className="group block rounded-2xl border border-concrete-200 bg-white p-4 shadow-soft transition-colors hover:border-brand/50"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-base font-bold text-ink">Rumah {r.namaPemilik}</p>
                      <p className="text-xs text-ink-3">
                        {r.kode}
                        {r.lokasi ? ` · ${r.lokasi}` : ""}
                        {r.program ? ` · ${r.program}` : ""}
                      </p>
                    </div>
                    <span className="text-right">
                      <span className="block text-xl font-extrabold text-ink">
                        {r.hitung.BOLEH_COR}/{r.kolom.length}
                      </span>
                      <span className="block text-[11px] font-semibold text-ink-3">boleh dicor</span>
                    </span>
                  </div>
                  <div className="mt-3">
                    <ProgressBar rumah={r} />
                  </div>
                  {peringatan.length > 0 && (
                    <p className="mt-3 flex items-start gap-1.5 rounded-lg bg-warn-50 px-2.5 py-1.5 text-xs font-semibold text-warn">
                      <AlertTriangle className="mt-px size-3.5 shrink-0" aria-hidden="true" />
                      <span>
                        {macetTeks(peringatan[0]!)}
                        {peringatan.length > 1 ? ` (+${peringatan.length - 1} lainnya)` : ""}
                      </span>
                    </p>
                  )}
                </Link>
              </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Queue({ session, queue, now }: { session: Session; queue: ReturnType<typeof queueFrom>; now: number }) {
  return (
    <section id="antrean" aria-labelledby="judul-antrean" className="scroll-mt-20">
      <div className="flex items-center gap-2">
        <ClipboardList className="size-5 text-brand" aria-hidden="true" />
        <h2 id="judul-antrean" className="text-lg font-extrabold text-ink">
          Antrean tenaga ahli <span className="text-ink-3">({queue.length})</span>
        </h2>
      </div>
      <p className="mt-1 text-sm text-ink-3">
        {session.role === "ahli"
          ? "Hanya hasil yang ragu atau tak terlihat yang masuk sini; kolom ini belum boleh dicor sampai kamu konfirmasi. Yang paling lama menunggu ada di atas."
          : "Hasil yang jelas langsung dinilai sistem. Yang ragu atau tak terlihat menunggu konfirmasi tenaga ahli di sini."}
      </p>
      {queue.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-concrete-200 bg-white p-5 text-sm text-ink-3">Tidak ada kolom yang menunggu.</p>
      ) : (
        <ul className="mt-3 divide-y divide-concrete-100 overflow-hidden rounded-2xl border border-concrete-200 bg-white shadow-soft">
          {queue.map(({ p, rumah, kolomLabel }) => {
            const style = STATUS_STYLE[p.statusSistem];
            const jam = (now - Date.parse(p.createdAt)) / 3_600_000;
            const lewat = jam >= BATAS_MACET_JAM.menungguAhli;
            const inner = (
              <>
                <span className={`size-2.5 shrink-0 rounded-full ${style.dot}`} aria-hidden="true" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-ink">
                    Rumah {rumah.namaPemilik} · Kolom {kolomLabel}
                  </span>
                  <span className="block text-xs text-ink-3">
                    Dikirim {formatTanggal(p.createdAt)} · Sistem: {OVERALL_LABEL[p.statusSistem].toLowerCase()}
                  </span>
                  {lewat && (
                    <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-warn-50 px-2 py-0.5 text-[11px] font-bold text-warn ring-1 ring-warn-100 ring-inset">
                      <AlertTriangle className="size-3" aria-hidden="true" /> Menunggu {lamaTeks(jam)}
                    </span>
                  )}
                </span>
                {session.role === "ahli" ? (
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-brand">
                    Periksa <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                ) : (
                  <span className="hidden sm:block">
                    {p.statusSistem !== "FOTO_ULANG" && <StatusPill status={p.statusSistem} />}
                  </span>
                )}
              </>
            );
            return (
              <li key={p.id}>
                {session.role === "ahli" ? (
                  <Link href={`/ruang-kerja/periksa/${p.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-concrete-50">
                    {inner}
                  </Link>
                ) : (
                  <Link href={`/ruang-kerja/rumah/${rumah.id}`} className="flex items-center gap-3 px-4 py-3 hover:bg-concrete-50">
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

type Tugas = { label: string; value: number; sub: string; href: string; icon: typeof Clock3; tone: string };

const jamSejak = (iso: string, now: number) => (now - Date.parse(iso)) / 3_600_000;

/** Kotak "Perlu ditindaklanjuti": pekerjaan berikutnya per peran, plus peringatan item yang macet. */
function TindakLanjut({
  session,
  views,
  queue,
  macet,
  now,
}: {
  session: Session;
  views: RumahView[];
  queue: ReturnType<typeof queueFrom>;
  macet: Macet[];
  now: number;
}) {
  const tertua = queue[0];
  const tertuaTeks = tertua ? `Tertua: ${lamaTeks(jamSejak(tertua.p.createdAt, now))} lalu` : "Antrean kosong";
  const lewat = macet.filter((m) => m.jenis === "MENUNGGU_AHLI").length;
  const rumahPerbaikan = views.filter((r) => r.hitung.PERBAIKAN > 0);
  const rumahBelumFoto = views.filter((r) => r.kolom.length > 0 && r.hitung.BELUM === r.kolom.length);
  const rumahSiapLapor = views.filter((r) => r.kolom.length > 0 && r.hitung.BOLEH_COR === r.kolom.length);
  const hrefRumah = (list: RumahView[]) => (list.length === 1 ? `/ruang-kerja/rumah/${list[0]!.id}` : "#rumah");

  const tugas: Tugas[] =
    session.role === "ahli"
      ? [
          {
            label: "Menunggu keputusanmu",
            value: queue.length,
            sub: tertuaTeks,
            href: tertua ? `/ruang-kerja/periksa/${tertua.p.id}` : "#antrean",
            icon: Clock3,
            tone: "text-brand",
          },
          {
            label: `Lewat ${BATAS_MACET_JAM.menungguAhli} jam`,
            value: lewat,
            sub: lewat ? "Tukang menunggu untuk mengecor" : "Tidak ada yang terlambat",
            href: "#antrean",
            icon: AlertTriangle,
            tone: "text-warn",
          },
        ]
      : [
          {
            label: "Perlu foto ulang",
            value: views.reduce((n, r) => n + r.hitung.PERBAIKAN, 0),
            sub: rumahPerbaikan.length ? `Di ${rumahPerbaikan.length} rumah. Ingatkan tukang.` : "Tidak ada",
            href: hrefRumah(rumahPerbaikan),
            icon: Wrench,
            tone: "text-bad",
          },
          {
            label: "Rumah belum ada foto",
            value: rumahBelumFoto.length,
            sub: rumahBelumFoto.length ? "Pastikan link sudah sampai ke tukang" : "Semua rumah sudah mulai",
            href: hrefRumah(rumahBelumFoto),
            icon: Camera,
            tone: "text-ink",
          },
          {
            label: "Menunggu tenaga ahli",
            value: queue.length,
            sub: lewat ? `${lewat} lewat ${BATAS_MACET_JAM.menungguAhli} jam` : tertuaTeks,
            href: "#antrean",
            icon: Clock3,
            tone: "text-brand",
          },
          {
            label: "Laporan siap dikirim",
            value: rumahSiapLapor.length,
            sub: rumahSiapLapor.length ? "Semua kolom boleh dicor" : "Belum ada rumah yang selesai",
            href: hrefRumah(rumahSiapLapor),
            icon: FileText,
            tone: "text-ok",
          },
        ];

  const peringatan = session.role === "ahli" ? macet.filter((m) => m.jenis === "MENUNGGU_AHLI") : macet;

  return (
    <section aria-labelledby="judul-tindak" className="rounded-2xl border border-concrete-200 bg-white p-4 shadow-soft sm:p-5">
      <div className="flex items-center gap-2">
        <ListTodo className="size-5 text-brand" aria-hidden="true" />
        <h2 id="judul-tindak" className="text-lg font-extrabold text-ink">
          Perlu ditindaklanjuti
        </h2>
      </div>
      <ul className={`mt-3 grid gap-2 ${tugas.length > 2 ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2"}`}>
        {tugas.map((t) => {
          const kosong = t.value === 0;
          const inner = (
            <>
              <t.icon className={`size-5 shrink-0 ${kosong ? "text-concrete-400" : t.tone}`} aria-hidden="true" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline gap-2">
                  <span className={`text-2xl font-extrabold ${kosong ? "text-concrete-400" : t.tone}`}>{t.value}</span>
                  <span className="truncate text-sm font-bold text-ink">{t.label}</span>
                </span>
                <span className="block truncate text-xs text-ink-3">{t.sub}</span>
              </span>
            </>
          );
          return (
            <li key={t.label}>
              {kosong ? (
                <div className="flex h-full items-center gap-3 rounded-xl border border-concrete-100 bg-concrete-50 p-3">{inner}</div>
              ) : (
                <Link
                  href={t.href}
                  className="group flex h-full items-center gap-3 rounded-xl border border-concrete-200 bg-white p-3 transition-colors hover:border-brand/50"
                >
                  {inner}
                  <ChevronRight className="size-4 shrink-0 text-concrete-400 group-hover:text-brand" aria-hidden="true" />
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      {peringatan.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-bold tracking-wide text-warn uppercase">Peringatan macet ({peringatan.length})</p>
          <MacetList items={peringatan.slice(0, 5)} role={session.role} className="mt-2" />
          {peringatan.length > 5 && <p className="mt-2 text-xs text-ink-3">+{peringatan.length - 5} peringatan lain ada di kartu rumah.</p>}
        </div>
      )}
    </section>
  );
}
