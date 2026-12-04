import { CheckCircle2, Clock3, Camera, Wrench } from "lucide-react";
import { KOLOM_STATE_LABEL, type KolomState, type Marks, type RumahView } from "@/lib/workflow";

export const STATE_STYLE: Record<KolomState, { pill: string; tile: string; border: string; bar: string; icon: typeof Clock3 }> = {
  BELUM: {
    pill: "bg-concrete-100 text-concrete-600 ring-concrete-200",
    tile: "border-concrete-200 bg-white text-concrete-500",
    border: "border-concrete-200",
    bar: "bg-concrete-300",
    icon: Camera,
  },
  MENUNGGU_AHLI: {
    pill: "bg-brand-50 text-brand-700 ring-brand-100",
    tile: "border-brand-100 bg-brand-50 text-brand-700",
    border: "border-brand-100",
    bar: "bg-brand",
    icon: Clock3,
  },
  BOLEH_COR: {
    pill: "bg-ok-50 text-ok ring-ok-100",
    tile: "border-ok-100 bg-ok-50 text-ok",
    border: "border-ok-100",
    bar: "bg-ok",
    icon: CheckCircle2,
  },
  PERBAIKAN: {
    pill: "bg-bad-50 text-bad ring-bad-100",
    tile: "border-bad-100 bg-bad-50 text-bad",
    border: "border-bad-100",
    bar: "bg-bad",
    icon: Wrench,
  },
};

export function StatePill({ state, className = "" }: { state: KolomState; className?: string }) {
  const s = STATE_STYLE[state];
  const Icon = s.icon;
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${s.pill} ${className}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {KOLOM_STATE_LABEL[state]}
    </span>
  );
}

const ORDER: KolomState[] = ["BOLEH_COR", "MENUNGGU_AHLI", "PERBAIKAN", "BELUM"];

export function ProgressBar({ rumah }: { rumah: RumahView }) {
  const total = rumah.kolom.length || 1;
  return (
    <div>
      <div className="flex h-2.5 overflow-hidden rounded-full bg-concrete-100" role="img" aria-label={`${rumah.hitung.BOLEH_COR} dari ${rumah.kolom.length} kolom boleh dicor`}>
        {ORDER.filter((s) => s !== "BELUM").map((s) =>
          rumah.hitung[s] ? (
            <span key={s} className={STATE_STYLE[s].bar} style={{ width: `${(rumah.hitung[s] / total) * 100}%` }} />
          ) : null,
        )}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs text-ink-3">
        {ORDER.map((s) =>
          rumah.hitung[s] ? (
            <span key={s} className="inline-flex items-center gap-1.5">
              <span className={`size-2 rounded-full ${STATE_STYLE[s].bar}`} aria-hidden="true" />
              {rumah.hitung[s]} {KOLOM_STATE_LABEL[s].toLowerCase()}
            </span>
          ) : null,
        )}
      </p>
    </div>
  );
}

const fmt = (n: number) => n.toLocaleString("id-ID", { maximumFractionDigits: 1, minimumFractionDigits: 1 });

/** Foto kolom dengan tanda ukur dari tukang (titik sengkang, jarak, sambungan, garis skala). */
export function MarkedPhoto({
  src,
  width,
  height,
  marks,
  spacingsCm,
  lapCm,
  limitCm,
  alt,
  className = "",
}: {
  src: string;
  width: number;
  height: number;
  marks: Marks;
  spacingsCm: number[];
  lapCm: number | null;
  limitCm: number;
  alt: string;
  className?: string;
}) {
  const sx = (v: number) => (v / 1000) * width;
  const sy = (v: number) => (v / 1000) * height;
  const u = width / 360; // ukuran tanda relatif terhadap lebar foto
  const pts = marks.sengkang;
  return (
    <div className={`relative ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} width={width} height={height} className="block h-auto w-full" loading="lazy" />
      <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {marks.skala && (
          <line x1={sx(marks.skala.a.x)} y1={sy(marks.skala.a.y)} x2={sx(marks.skala.b.x)} y2={sy(marks.skala.b.y)} stroke="#d30001" strokeWidth={2.2 * u} />
        )}
        {pts.slice(1).map((b, i) => {
          const a = pts[i]!;
          const cm = spacingsCm[i];
          const color = cm === undefined ? "#0a4cb0" : cm > limitCm ? "#c2362b" : "#138a4f";
          return (
            <g key={`s${i}`}>
              <line x1={sx(a.x)} y1={sy(a.y)} x2={sx(b.x)} y2={sy(b.y)} stroke={color} strokeWidth={2 * u} strokeDasharray={`${5 * u} ${3 * u}`} />
              {cm !== undefined && (
                <text x={Math.max(sx(a.x), sx(b.x)) + 8 * u} y={(sy(a.y) + sy(b.y)) / 2} fontSize={11 * u} fontWeight={800} fill={color} stroke="#fff" strokeWidth={3 * u} paintOrder="stroke" dominantBaseline="middle">
                  {fmt(cm)} cm
                </text>
              )}
            </g>
          );
        })}
        {pts.map((p, i) => (
          <circle key={`p${i}`} cx={sx(p.x)} cy={sy(p.y)} r={6 * u} fill="#0a4cb0" stroke="#fff" strokeWidth={2 * u} />
        ))}
        {marks.sambungan && (
          <g>
            <line x1={sx(marks.sambungan.a.x)} y1={sy(marks.sambungan.a.y)} x2={sx(marks.sambungan.b.x)} y2={sy(marks.sambungan.b.y)} stroke="#a76a10" strokeWidth={3 * u} />
            {[marks.sambungan.a, marks.sambungan.b].map((p, i) => (
              <rect key={i} x={sx(p.x) - 6 * u} y={sy(p.y) - 6 * u} width={12 * u} height={12 * u} rx={2 * u} fill="#a76a10" stroke="#fff" strokeWidth={2 * u} />
            ))}
            {lapCm !== null && (
              <text
                x={sx(marks.sambungan.a.y < marks.sambungan.b.y ? marks.sambungan.a.x : marks.sambungan.b.x) + 8 * u}
                y={sy(Math.min(marks.sambungan.a.y, marks.sambungan.b.y)) - 10 * u}
                textAnchor="end"
                fontSize={11 * u}
                fontWeight={800}
                fill="#a76a10"
                stroke="#fff"
                strokeWidth={3 * u}
                paintOrder="stroke"
              >
                sambungan {fmt(lapCm)} cm
              </text>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}

export function formatTanggal(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  });
}

export function SetupNotice({ what }: { what: "penyimpanan" | "login" }) {
  return (
    <div className="rounded-2xl border border-warn-100 bg-warn-50 p-5 text-sm text-ink-2">
      <p className="font-bold text-warn">{what === "penyimpanan" ? "Penyimpanan belum disiapkan" : "Login belum disiapkan"}</p>
      <p className="mt-1 leading-relaxed">
        {what === "penyimpanan"
          ? "Isi SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY di pengaturan server, lalu jalankan supabase/schema.sql. Panduannya ada di README."
          : "Isi CEKCOR_SESSION_SECRET, CEKCOR_TIM_PASSWORD, dan CEKCOR_AHLI_PASSWORD di pengaturan server. Panduannya ada di README."}
      </p>
    </div>
  );
}
