import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, CheckCircle2, ClipboardList, Clock3, Home, Plus, Wrench } from "lucide-react";
import { requireSession, type Session } from "@/lib/server/session";
import { getStore } from "@/lib/server/store";
import { loadRumahViews, queueFrom } from "@/lib/server/data";
import { STATUS_STYLE, StatusPill } from "@/components/Status";
import { OVERALL_LABEL } from "@/lib/rules";
import { ProgressBar, SetupNotice, formatTanggal } from "@/components/kerja/ui";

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

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-concrete-200 bg-white p-4 shadow-soft">
            <s.icon className={`size-5 ${s.tone}`} aria-hidden="true" />
            <p className={`mt-2 text-3xl font-extrabold tracking-tight ${s.tone}`}>{s.value}</p>
            <p className="text-xs font-semibold text-ink-3 sm:text-sm">{s.label}</p>
          </div>
        ))}
      </div>

      <Queue session={session} queue={queue} />

      <section aria-labelledby="judul-rumah">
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
            {views.map((r) => (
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
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Queue({ session, queue }: { session: Session; queue: ReturnType<typeof queueFrom> }) {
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
          ? "Kolom baru boleh dicor setelah kamu konfirmasi. Yang paling lama menunggu ada di atas."
          : "Setiap hasil foto dikonfirmasi tenaga ahli sebelum tukang boleh mengecor."}
      </p>
      {queue.length === 0 ? (
        <p className="mt-3 rounded-2xl border border-concrete-200 bg-white p-5 text-sm text-ink-3">Tidak ada kolom yang menunggu.</p>
      ) : (
        <ul className="mt-3 divide-y divide-concrete-100 overflow-hidden rounded-2xl border border-concrete-200 bg-white shadow-soft">
          {queue.map(({ p, rumah, kolomLabel }) => {
            const style = STATUS_STYLE[p.statusSistem];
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
