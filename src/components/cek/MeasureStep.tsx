"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  RotateCcw,
  Ruler,
  Trash2,
  TriangleAlert,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { ColumnSize } from "@/lib/criteria";
import { CRITERIA, MEASUREMENT_UNCERTAINTY, stirrupSpacingTolerance } from "@/lib/criteria";
import type { Extraction, Measurement } from "@/lib/rules";
import type { Marks } from "@/lib/workflow";
import { detectScale, toGray, type ScaleResult } from "@/lib/scale";
import { loadImage } from "@/lib/image";

export type MeasureImage = { url: string; width: number; height: number };

type Pt = { id: number; x: number; y: number };
type Mode = "sengkang" | "sambungan" | "kalibrasi";

type Props = {
  image: MeasureImage;
  extraction: Extraction;
  columnSize: ColumnSize;
  sampleTitle?: string;
  onDone: (m: Measurement, marks: Marks) => void;
  onBack: () => void;
};

const fmt = (n: number, d = 1) => n.toLocaleString("id-ID", { maximumFractionDigits: d, minimumFractionDigits: d });

async function loadGray(url: string, w: number, h: number) {
  const img = await loadImage(url);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no ctx");
  ctx.drawImage(img, 0, 0, w, h);
  return toGray(ctx.getImageData(0, 0, w, h).data, w, h);
}

export function MeasureStep({ image, extraction, columnSize, sampleTitle, onDone, onBack }: Props) {
  const W = image.width;
  const H = image.height;
  const idRef = useRef(1);
  const nextId = () => idRef.current++;

  const aiStirrups = useMemo<Pt[]>(
    () =>
      extraction.sengkang.titik.map((p, i) => ({ id: -1 - i, x: (p.x / 1000) * W, y: (p.y / 1000) * H })),
    [extraction, W, H],
  );
  const aiLap = useMemo(() => {
    const s = extraction.sambungan;
    if (!s.terlihat || !s.awal || !s.akhir) return null;
    return {
      a: { id: -100, x: (s.awal.x / 1000) * W, y: (s.awal.y / 1000) * H },
      b: { id: -101, x: (s.akhir.x / 1000) * W, y: (s.akhir.y / 1000) * H },
    };
  }, [extraction, W, H]);

  const [stirrups, setStirrups] = useState<Pt[]>(aiStirrups);
  const [lap, setLap] = useState<{ a: Pt; b: Pt | null } | null>(aiLap);
  const [mode, setMode] = useState<Mode>("sengkang");
  const [selected, setSelected] = useState<number | null>(null);
  const [zoom, setZoom] = useState(1);
  const [screenScale, setScreenScale] = useState(1);

  const [auto, setAuto] = useState<ScaleResult | null>(null);
  const [scaleState, setScaleState] = useState<"mencari" | "otomatis" | "gagal">(
    extraction.acuan.kotak ? "mencari" : "gagal",
  );
  const [calib, setCalib] = useState<{ a: Pt | null; b: Pt | null; cm: number }>({ a: null, b: null, cm: 10 });
  const [useManual, setUseManual] = useState(!extraction.acuan.kotak);

  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{ kind: "s" | "lapA" | "lapB" | "calA" | "calB"; id?: number } | null>(null);
  const downRef = useRef<{ x: number; y: number; t: number } | null>(null);

  // Deteksi skala otomatis dari kartu ukur (kode, bukan AI).
  useEffect(() => {
    const box = extraction.acuan.kotak;
    if (!box) return;
    let cancelled = false;
    loadGray(image.url, W, H)
      .then((gray) => {
        if (cancelled) return;
        const px = {
          x0: (Math.min(box.x0, box.x1) / 1000) * W,
          x1: (Math.max(box.x0, box.x1) / 1000) * W,
          y0: (Math.min(box.y0, box.y1) / 1000) * H,
          y1: (Math.max(box.y0, box.y1) / 1000) * H,
        };
        const r = detectScale(gray, W, H, px);
        if (r && r.squares >= 5 && r.confidence >= 0.35) {
          setAuto(r);
          setScaleState("otomatis");
        } else {
          setScaleState("gagal");
          setUseManual(true);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setScaleState("gagal");
          setUseManual(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [extraction, image.url, W, H]);

  // Skala layar (px layar per px gambar) supaya tanda tetap mudah disentuh.
  useEffect(() => {
    const el = svgRef.current;
    if (!el) return;
    const update = () => setScreenScale(el.getBoundingClientRect().width / W || 1);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [W, zoom]);

  const manualPx =
    calib.a && calib.b && calib.cm > 0 ? Math.hypot(calib.a.x - calib.b.x, calib.a.y - calib.b.y) / calib.cm : null;
  const pxPerCm = useManual ? manualPx : (auto?.pxPerCm ?? null);
  const scaleMethod: Measurement["scaleMethod"] = pxPerCm ? (useManual ? "manual" : "otomatis") : null;

  const sorted = useMemo(() => [...stirrups].sort((p, q) => q.y - p.y), [stirrups]);
  const spacings = useMemo(() => {
    if (!pxPerCm) return [];
    const out: { cm: number; a: Pt; b: Pt }[] = [];
    for (let i = 1; i < sorted.length; i++) {
      const a = sorted[i - 1]!;
      const b = sorted[i]!;
      out.push({ cm: Math.hypot(a.x - b.x, a.y - b.y) / pxPerCm, a, b });
    }
    return out;
  }, [sorted, pxPerCm]);
  const lapCm = lap?.b && pxPerCm ? Math.hypot(lap.a.x - lap.b.x, lap.a.y - lap.b.y) / pxPerCm : null;

  const limit = CRITERIA.maxStirrupSpacingCm + stirrupSpacingTolerance(columnSize);
  const u = MEASUREMENT_UNCERTAINTY.stirrupSpacingCm;
  const spacingColor = (cm: number) => (cm + u <= limit ? "#138a4f" : cm - u > limit ? "#c2362b" : "#a76a10");

  // Ukuran tanda dalam px gambar, setara ±px layar.
  const s = 1 / screenScale;
  const R = 9 * s;
  const HIT = 22 * s;
  const STROKE = 2.5 * s;
  const FONT = 12 * s;

  const toImg = useCallback(
    (clientX: number, clientY: number) => {
      const el = svgRef.current!;
      const r = el.getBoundingClientRect();
      return {
        x: Math.min(W, Math.max(0, ((clientX - r.left) / r.width) * W)),
        y: Math.min(H, Math.max(0, ((clientY - r.top) / r.height) * H)),
      };
    },
    [W, H],
  );

  function startDrag(e: React.PointerEvent, kind: NonNullable<typeof dragRef.current>["kind"], id?: number) {
    e.stopPropagation();
    (e.target as Element).setPointerCapture?.(e.pointerId);
    dragRef.current = { kind, id };
    if (kind === "s" && id !== undefined) setSelected(id);
  }

  function onMove(e: React.PointerEvent) {
    const d = dragRef.current;
    if (!d) return;
    const p = toImg(e.clientX, e.clientY);
    if (d.kind === "s") setStirrups((list) => list.map((q) => (q.id === d.id ? { ...q, ...p } : q)));
    else if (d.kind === "lapA") setLap((l) => (l ? { ...l, a: { ...l.a, ...p } } : l));
    else if (d.kind === "lapB") setLap((l) => (l && l.b ? { ...l, b: { ...l.b, ...p } } : l));
    else if (d.kind === "calA") setCalib((c) => (c.a ? { ...c, a: { ...c.a, ...p } } : c));
    else if (d.kind === "calB") setCalib((c) => (c.b ? { ...c, b: { ...c.b, ...p } } : c));
  }

  function onUp() {
    dragRef.current = null;
  }

  function onBgDown(e: React.PointerEvent) {
    downRef.current = { x: e.clientX, y: e.clientY, t: Date.now() };
  }

  function onBgUp(e: React.PointerEvent) {
    const d = downRef.current;
    downRef.current = null;
    if (!d || dragRef.current) return;
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 8) return;
    const p = toImg(e.clientX, e.clientY);
    if (mode === "sengkang") {
      const id = nextId();
      setStirrups((list) => [...list, { id, ...p }]);
      setSelected(id);
    } else if (mode === "sambungan") {
      setLap((l) => {
        if (!l) return { a: { id: nextId(), ...p }, b: null };
        if (!l.b) return { ...l, b: { id: nextId(), ...p } };
        const da = Math.hypot(l.a.x - p.x, l.a.y - p.y);
        const db = Math.hypot(l.b.x - p.x, l.b.y - p.y);
        return da < db ? { ...l, a: { ...l.a, ...p } } : { ...l, b: { ...l.b, ...p } };
      });
    } else {
      setCalib((c) => {
        if (!c.a || c.b) return { ...c, a: { id: nextId(), ...p }, b: null };
        return { ...c, b: { id: nextId(), ...p } };
      });
    }
  }

  function finish() {
    const n = (p: { x: number; y: number }) => ({
      x: Math.round((p.x / W) * 10000) / 10,
      y: Math.round((p.y / H) * 10000) / 10,
    });
    const skala: Marks["skala"] = useManual
      ? calib.a && calib.b
        ? { a: n(calib.a), b: n(calib.b), cm: calib.cm }
        : null
      : auto
        ? { a: n({ x: auto.line.x0, y: auto.line.y0 }), b: n({ x: auto.line.x1, y: auto.line.y1 }), cm: auto.squares }
        : null;
    onDone(
      {
        pxPerCm,
        scaleMethod,
        spacingsCm: spacings.map((x) => Math.round(x.cm * 10) / 10),
        lapCm: lapCm === null ? null : Math.round(lapCm * 10) / 10,
      },
      {
        sengkang: sorted.map(n),
        sambungan: lap?.b ? { a: n(lap.a), b: n(lap.b) } : null,
        skala,
      },
    );
  }

  const modes: { id: Mode; label: string }[] = [
    { id: "sengkang", label: `Sengkang (${stirrups.length})` },
    { id: "sambungan", label: "Sambungan" },
    { id: "kalibrasi", label: "Skala" },
  ];

  const hint =
    mode === "sengkang"
      ? "Ketuk foto untuk menambah titik di setiap sengkang (pada besi paling kiri). Geser titik kalau meleset."
      : mode === "sambungan"
        ? "Ketuk dua ujung daerah tumpang-tindih besi. Lewati kalau tidak ada sambungan."
        : "Ketuk dua titik yang jaraknya diketahui, misalnya ujung atas dan bawah kotak kartu (10 cm) atau dua angka di meteran.";

  return (
    <div className="animate-fade-up">
      <div className="mb-4">
        {sampleTitle && (
          <p className="mb-3 inline-flex rounded-full bg-concrete-100 px-3 py-1 text-xs font-semibold text-ink-3">
            Contoh ilustrasi: {sampleTitle}. Titik usulan sengaja sedikit meleset, skala dibaca dari gambar kartu.
          </p>
        )}
        <p className="text-xs font-bold tracking-wide text-brand uppercase">Langkah 3 · Periksa titik ukur</p>
        <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-ink">Cek tanda dari AI, betulkan kalau meleset</h2>
        <p className="mt-1 text-sm leading-relaxed text-ink-3">
          AI hanya mengusulkan letak sengkang dan sambungan. Jarak dalam cm dihitung dari kotak 1 cm di kartu ukur.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
        <div>
          {/* Pilihan mode */}
          <div className="mb-3 grid grid-cols-3 gap-1 rounded-xl bg-concrete-100 p-1" role="tablist" aria-label="Yang ditandai">
            {modes.map((m) => (
              <button
                key={m.id}
                type="button"
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => {
                  setMode(m.id);
                  setSelected(null);
                  if (m.id === "kalibrasi") setUseManual(true);
                }}
                className={`h-10 rounded-lg text-sm font-bold transition-colors ${
                  mode === m.id ? "bg-white text-ink shadow-soft" : "text-ink-3 hover:text-ink"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <p className="mb-3 text-sm text-ink-3">{hint}</p>

          <div className="relative overflow-auto rounded-2xl border border-concrete-200 bg-ink" style={{ maxHeight: "70vh" }}>
            <div
              className="relative mx-auto"
              style={{ width: `calc(min(100%, 68vh * ${(W / H).toFixed(4)}) * ${zoom})` }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt="Foto tulangan kolom untuk ditandai" className="block h-auto w-full select-none" draggable={false} />
              <svg
                ref={svgRef}
                viewBox={`0 0 ${W} ${H}`}
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
                style={{ touchAction: "pan-x pan-y" }}
                onPointerDown={onBgDown}
                onPointerUp={(e) => {
                  onUp();
                  onBgUp(e);
                }}
                onPointerMove={onMove}
                onPointerCancel={() => {
                  dragRef.current = null;
                  downRef.current = null;
                }}
              >
                {/* Garis skala otomatis */}
                {!useManual && auto && (
                  <g pointerEvents="none">
                    <line x1={auto.line.x0} y1={auto.line.y0} x2={auto.line.x1} y2={auto.line.y1} stroke="#d30001" strokeWidth={STROKE * 1.4} />
                    <text x={auto.line.x0 + 8 * s} y={(auto.line.y0 + auto.line.y1) / 2} fontSize={FONT} fontWeight={800} fill="#d30001" stroke="#fff" strokeWidth={3 * s} paintOrder="stroke">
                      {auto.squares} kotak = {auto.squares} cm
                    </text>
                  </g>
                )}

                {/* Jarak antarsengkang */}
                {spacings.map((sp, i) => {
                  const mx = Math.max(sp.a.x, sp.b.x) + 14 * s;
                  const my = (sp.a.y + sp.b.y) / 2;
                  return (
                    <g key={`sp${i}`} pointerEvents="none">
                      <line x1={sp.a.x} y1={sp.a.y} x2={sp.b.x} y2={sp.b.y} stroke={spacingColor(sp.cm)} strokeWidth={STROKE} strokeDasharray={`${6 * s} ${4 * s}`} />
                      <text x={mx} y={my} fontSize={FONT} fontWeight={800} fill={spacingColor(sp.cm)} stroke="#fff" strokeWidth={3 * s} paintOrder="stroke" dominantBaseline="middle">
                        {fmt(sp.cm)} cm
                      </text>
                    </g>
                  );
                })}

                {/* Titik sengkang */}
                {stirrups.map((p) => (
                  <g key={p.id}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={HIT}
                      fill="transparent"
                      style={{ touchAction: "none", cursor: "grab" }}
                      onPointerDown={(e) => startDrag(e, "s", p.id)}
                    />
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={R}
                      fill={selected === p.id ? "#d30001" : "#0a4cb0"}
                      stroke="#fff"
                      strokeWidth={STROKE}
                      pointerEvents="none"
                      opacity={mode === "sengkang" ? 1 : 0.55}
                    />
                  </g>
                ))}

                {/* Sambungan */}
                {lap && (
                  <g>
                    {lap.b && (
                      <line x1={lap.a.x} y1={lap.a.y} x2={lap.b.x} y2={lap.b.y} stroke="#a76a10" strokeWidth={STROKE * 1.6} pointerEvents="none" />
                    )}
                    {[lap.a, lap.b].map((p, i) =>
                      p ? (
                        <g key={`lap${i}`}>
                          <circle cx={p.x} cy={p.y} r={HIT} fill="transparent" style={{ touchAction: "none", cursor: "grab" }} onPointerDown={(e) => startDrag(e, i === 0 ? "lapA" : "lapB")} />
                          <rect x={p.x - R} y={p.y - R} width={R * 2} height={R * 2} rx={2 * s} fill="#a76a10" stroke="#fff" strokeWidth={STROKE} pointerEvents="none" />
                        </g>
                      ) : null,
                    )}
                    {lap.b && lapCm !== null && (
                      <text
                        x={(lap.a.y < lap.b.y ? lap.a : lap.b).x + R * 1.3}
                        y={Math.min(lap.a.y, lap.b.y) - R * 2}
                        textAnchor="end"
                        fontSize={FONT}
                        fontWeight={800}
                        fill="#a76a10"
                        stroke="#fff"
                        strokeWidth={3 * s}
                        paintOrder="stroke"
                        pointerEvents="none"
                      >
                        sambungan {fmt(lapCm)} cm
                      </text>
                    )}
                  </g>
                )}

                {/* Kalibrasi manual */}
                {useManual && (calib.a || calib.b) && (
                  <g>
                    {calib.a && calib.b && (
                      <line x1={calib.a.x} y1={calib.a.y} x2={calib.b.x} y2={calib.b.y} stroke="#d30001" strokeWidth={STROKE * 1.4} pointerEvents="none" />
                    )}
                    {[calib.a, calib.b].map((p, i) =>
                      p ? (
                        <g key={`cal${i}`}>
                          <circle cx={p.x} cy={p.y} r={HIT} fill="transparent" style={{ touchAction: "none", cursor: "grab" }} onPointerDown={(e) => startDrag(e, i === 0 ? "calA" : "calB")} />
                          <path d={`M${p.x - R} ${p.y}h${R * 2}M${p.x} ${p.y - R}v${R * 2}`} stroke="#d30001" strokeWidth={STROKE * 1.2} pointerEvents="none" />
                        </g>
                      ) : null,
                    )}
                  </g>
                )}
              </svg>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => (z === 1 ? 2 : 1))}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-concrete-300 bg-white px-3 text-sm font-semibold text-ink hover:bg-concrete-50"
            >
              {zoom === 1 ? <ZoomIn className="size-4" aria-hidden="true" /> : <ZoomOut className="size-4" aria-hidden="true" />}
              {zoom === 1 ? "Perbesar" : "Perkecil"}
            </button>
            {mode === "sengkang" && (
              <>
                <button
                  type="button"
                  disabled={selected === null}
                  onClick={() => {
                    setStirrups((l) => l.filter((p) => p.id !== selected));
                    setSelected(null);
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-xl border border-concrete-300 bg-white px-3 text-sm font-semibold text-ink hover:bg-concrete-50 disabled:opacity-40"
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Hapus titik terpilih
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStirrups(aiStirrups);
                    setSelected(null);
                  }}
                  className="inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-ink-3 hover:bg-concrete-100"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Usulan AI
                </button>
              </>
            )}
            {mode === "sambungan" && (
              <button
                type="button"
                disabled={!lap}
                onClick={() => setLap(null)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-concrete-300 bg-white px-3 text-sm font-semibold text-ink hover:bg-concrete-50 disabled:opacity-40"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Tidak ada sambungan
              </button>
            )}
          </div>
        </div>

        {/* Panel samping */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-concrete-200 bg-white p-4 shadow-soft">
            <p className="flex items-center gap-2 text-sm font-bold text-ink">
              <Ruler className="size-4 text-brand" aria-hidden="true" />
              Skala
            </p>
            {scaleState === "mencari" && !useManual && (
              <p className="mt-2 flex items-center gap-2 text-sm text-ink-3">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" /> Membaca kotak kartu ukur…
              </p>
            )}
            {!useManual && auto && (
              <div className="mt-2 text-sm">
                <p className="flex items-center gap-1.5 font-semibold text-ok">
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Otomatis dari kartu ukur
                </p>
                <p className="mt-1 text-ink-3">
                  {auto.squares} kotak terbaca, 1 cm = {fmt(auto.pxPerCm)} px.
                </p>
                <button type="button" onClick={() => { setUseManual(true); setMode("kalibrasi"); }} className="mt-2 text-xs font-semibold text-ink-3 underline underline-offset-2 hover:text-ink">
                  Garis merah tidak di kartu? Atur manual
                </button>
              </div>
            )}
            {useManual && (
              <div className="mt-2 text-sm">
                {scaleState === "gagal" && (
                  <p className="flex items-start gap-1.5 text-warn">
                    <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                    Kartu ukur tidak terbaca otomatis. Tentukan skala manual.
                  </p>
                )}
                <p className="mt-2 text-ink-3">Buka tab Skala, ketuk dua titik, lalu isi jaraknya:</p>
                <div className="mt-2 flex items-center gap-2">
                  <button type="button" aria-label="Kurangi" onClick={() => setCalib((c) => ({ ...c, cm: Math.max(1, c.cm - 1) }))} className="inline-flex size-9 items-center justify-center rounded-lg border border-concrete-300">
                    <Minus className="size-4" />
                  </button>
                  <label className="flex items-center gap-1.5">
                    <input
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={200}
                      step={0.5}
                      value={calib.cm}
                      onChange={(e) => setCalib((c) => ({ ...c, cm: Math.max(0, Number(e.target.value) || 0) }))}
                      className="h-9 w-20 rounded-lg border border-concrete-300 px-2 text-center font-bold"
                      aria-label="Jarak dua titik kalibrasi dalam cm"
                    />
                    <span className="text-ink-3">cm</span>
                  </label>
                  <button type="button" aria-label="Tambah" onClick={() => setCalib((c) => ({ ...c, cm: Math.min(200, c.cm + 1) }))} className="inline-flex size-9 items-center justify-center rounded-lg border border-concrete-300">
                    <Plus className="size-4" />
                  </button>
                </div>
                <p className="mt-2 font-semibold text-ink-2">
                  {manualPx ? `1 cm = ${fmt(manualPx)} px` : calib.a ? "Ketuk titik kedua." : "Belum ada titik."}
                </p>
                {auto && (
                  <button type="button" onClick={() => setUseManual(false)} className="mt-2 text-xs font-semibold text-ink-3 underline underline-offset-2 hover:text-ink">
                    Pakai skala otomatis lagi
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-concrete-200 bg-white p-4 shadow-soft">
            <p className="text-sm font-bold text-ink">Hasil ukur sementara</p>
            {pxPerCm ? (
              <ul className="mt-2 space-y-1 text-sm text-ink-3">
                <li>
                  Jarak sengkang:{" "}
                  {spacings.length ? (
                    <strong className="text-ink">
                      terlebar {fmt(Math.max(...spacings.map((x) => x.cm)))} cm ({spacings.length} jarak)
                    </strong>
                  ) : (
                    "tandai minimal 2 sengkang"
                  )}
                </li>
                <li>
                  Sambungan: {lapCm !== null ? <strong className="text-ink">{fmt(lapCm)} cm</strong> : "tidak ditandai"}
                </li>
              </ul>
            ) : (
              <p className="mt-2 text-sm text-ink-3">Tentukan skala dulu.</p>
            )}
            <p className="mt-3 text-xs text-concrete-500">
              Hijau: aman dari batas. Kuning: dekat batas. Merah: melewati batas {fmt(limit)} cm.
            </p>
          </div>

          <div className="grid gap-2">
            <button
              type="button"
              onClick={finish}
              disabled={!pxPerCm}
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-base font-bold text-white shadow-soft transition-colors hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Lihat hasil pemeriksaan
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onBack}
              className="inline-flex h-11 items-center justify-center rounded-xl border border-concrete-300 bg-white px-5 text-sm font-bold text-ink hover:bg-concrete-50"
            >
              {sampleTitle ? "Kembali ke contoh" : "Ganti foto"}
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
