"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  Camera,
  ImagePlus,
  Ruler,
  Sun,
  Focus,
  Maximize,
  Download,
  ArrowRight,
  Loader2,
  AlertCircle,
  X,
  Send,
  CheckCircle2,
} from "lucide-react";
import { COLUMN_SIZES, type ColumnSize } from "@/lib/criteria";
import { evaluate, precheck, type Extraction, type Measurement, type Report } from "@/lib/rules";
import { SAMPLES, type Sample } from "@/lib/samples";
import { prepareImage, loadImage, ImageError, type PreparedImage } from "@/lib/image";
import { RebarIllustration } from "@/components/RebarIllustration";
import { ResultView } from "./ResultView";
import { MeasureStep, type MeasureImage } from "./MeasureStep";
import type { Marks } from "@/lib/workflow";

/** Mode kirim: dipakai di halaman tukang. Hasil jelas langsung berstatus; yang ragu masuk antrean tenaga ahli. */
export type SubmitTarget = {
  token: string;
  kolomId: string;
  kolomLabel: string;
  columnSize: ColumnSize;
  onSent: () => void;
  onCancel: () => void;
};

type Captured = { extraction: Extraction; sig: string | null };

type Phase =
  | { name: "siap" }
  | { name: "preview"; image: PreparedImage }
  | { name: "loading"; image: PreparedImage }
  | { name: "ukur"; image: MeasureImage; extraction: Extraction; sample?: Sample; photo?: PreparedImage; sig?: string | null }
  | {
      name: "hasil";
      report: Report;
      imageUrl: string;
      sample?: Sample;
      photo?: PreparedImage;
      captured?: Captured & { measurement: Measurement; marks: Marks };
    };

/** Ubah ilustrasi SVG contoh menjadi gambar raster, supaya diukur dengan cara yang sama seperti foto asli. */
async function rasterizeSvg(svg: SVGSVGElement, scale = 3): Promise<MeasureImage> {
  const vb = svg.viewBox.baseVal;
  const w = Math.round(vb.width * scale);
  const h = Math.round(vb.height * scale);
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(w));
  clone.setAttribute("height", String(h));
  clone.removeAttribute("class");
  clone.setAttribute("font-family", "Arial, Helvetica, sans-serif");
  const src = URL.createObjectURL(
    new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }),
  );
  try {
    const img = await loadImage(src);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("no ctx");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    if (!blob) throw new Error("no blob");
    return { url: URL.createObjectURL(blob), width: w, height: h };
  } finally {
    URL.revokeObjectURL(src);
  }
}

const TIPS = [
  { icon: Ruler, image: "panduan-kartu.webp", title: "Pasang acuan", text: "Tempel kartu ukur CekCor atau meteran lurus di samping besi utama." },
  { icon: Maximize, image: "panduan-jarak.webp", title: "Kolom utuh", text: "Foto dari depan, jarak 1–1,5 m, terlihat minimal 1 m tinggi kolom." },
  { icon: Focus, image: "panduan-tegak.webp", title: "Tegak lurus", text: "HP sejajar kolom, tidak miring ke atas atau samping." },
  { icon: Sun, image: "panduan-terang.webp", title: "Cukup terang", text: "Hindari bayangan gelap dan foto buram. Ketuk layar untuk fokus." },
];

const LOADING_STEPS = [
  "Mencari kartu ukur di foto…",
  "Menghitung besi utama…",
  "Menandai letak sengkang…",
  "Membaca bentuk kait dan sambungan…",
  "Menyiapkan titik untuk kamu cek…",
];

export function CekFlow({
  submit,
  tipImages = {},
}: { submit?: SubmitTarget; tipImages?: Record<string, string | null> } = {}) {
  const [phase, setPhase] = useState<Phase>({ name: "siap" });
  const [pickedSize, setColumnSize] = useState<ColumnSize>(15);
  const columnSize = submit?.columnSize ?? pickedSize;
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const cameraRef = useRef<HTMLInputElement>(null);
  const galleryRef = useRef<HTMLInputElement>(null);
  const topRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const sampleUrlRef = useRef<string | null>(null);

  // Bebaskan blob URL lama.
  useEffect(() => {
    return () => {
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      if (sampleUrlRef.current) URL.revokeObjectURL(sampleUrlRef.current);
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (phase.name !== "loading") return;
    const id = setInterval(() => setStepIdx((i) => Math.min(i + 1, LOADING_STEPS.length - 1)), 1600);
    return () => clearInterval(id);
  }, [phase.name]);

  function scrollTop() {
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    setPreparing(true);
    try {
      const img = await prepareImage(file);
      if (previewUrlRef.current) URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = img.previewUrl;
      setPhase({ name: "preview", image: img });
      scrollTop();
    } catch (err) {
      setError(err instanceof ImageError ? err.message : "Foto gagal diproses. Coba foto lain.");
    } finally {
      setPreparing(false);
    }
  }

  async function analyze(image: PreparedImage) {
    setError(null);
    setStepIdx(0);
    setPhase({ name: "loading", image });
    scrollTop();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const timeout = setTimeout(() => ctrl.abort(), 70_000);
    try {
      const res = await fetch("/api/analisis", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ image: image.base64, mimeType: image.mimeType }),
        signal: ctrl.signal,
      });
      let data: { extraction?: Extraction; sig?: string | null; message?: string } = {};
      try {
        data = await res.json();
      } catch {
        data = {};
      }
      if (!res.ok || !data.extraction) {
        throw new Error(data.message || "Analisis gagal. Coba lagi.");
      }
      const early = precheck(data.extraction, columnSize);
      if (early) {
        setPhase({ name: "hasil", report: early, imageUrl: image.previewUrl, photo: image });
      } else {
        setPhase({
          name: "ukur",
          image: { url: image.previewUrl, width: image.width, height: image.height },
          extraction: data.extraction,
          photo: image,
          sig: data.sig ?? null,
        });
      }
      scrollTop();
    } catch (err) {
      const msg =
        err instanceof DOMException && err.name === "AbortError"
          ? "Waktu analisis habis. Periksa sinyal lalu coba lagi."
          : err instanceof TypeError
            ? "Tidak bisa terhubung ke server. Periksa koneksi internet."
            : err instanceof Error
              ? err.message
              : "Analisis gagal. Coba lagi.";
      setError(msg);
      setPhase({ name: "preview", image });
    } finally {
      clearTimeout(timeout);
      abortRef.current = null;
    }
  }

  function cancel() {
    abortRef.current?.abort();
  }

  async function runSample(sample: Sample, svg: SVGSVGElement | null) {
    setError(null);
    if (!svg) return;
    try {
      const image = await rasterizeSvg(svg);
      if (sampleUrlRef.current) URL.revokeObjectURL(sampleUrlRef.current);
      sampleUrlRef.current = image.url;
      setColumnSize(15);
      setPhase({ name: "ukur", image, extraction: sample.extraction, sample });
      scrollTop();
    } catch {
      setError("Contoh gagal dibuka di browser ini. Coba muat ulang halaman.");
    }
  }

  function finishMeasure(m: Measurement, marks: Marks) {
    if (phase.name !== "ukur") return;
    const size = phase.sample ? 15 : columnSize;
    setPhase({
      name: "hasil",
      report: evaluate(phase.extraction, m, size),
      imageUrl: phase.image.url,
      sample: phase.sample,
      photo: phase.photo,
      captured: phase.photo ? { extraction: phase.extraction, sig: phase.sig ?? null, measurement: m, marks } : undefined,
    });
    scrollTop();
  }

  async function send() {
    if (!submit || phase.name !== "hasil" || !phase.photo || !phase.captured) return;
    if (!phase.captured.sig) {
      setError("Server belum siap menerima kiriman (kunci sesi belum diisi). Hubungi tim pilot.");
      return;
    }
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/pemeriksaan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token: submit.token,
          kolomId: submit.kolomId,
          image: phase.photo.base64,
          fotoW: phase.photo.width,
          fotoH: phase.photo.height,
          extraction: phase.captured.extraction,
          sig: phase.captured.sig,
          measurement: phase.captured.measurement,
          marks: phase.captured.marks,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message || "Gagal mengirim. Coba lagi.");
      submit.onSent();
    } catch (err) {
      setError(
        err instanceof TypeError
          ? "Tidak bisa terhubung ke server. Periksa sinyal lalu kirim lagi."
          : err instanceof Error
            ? err.message
            : "Gagal mengirim. Coba lagi.",
      );
    } finally {
      setSending(false);
    }
  }

  function backFromMeasure() {
    if (phase.name === "ukur" && phase.photo) setPhase({ name: "preview", image: phase.photo });
    else reset();
  }

  function reset() {
    setError(null);
    setPhase({ name: "siap" });
    scrollTop();
  }

  return (
    <div ref={topRef} className="scroll-mt-20">
      <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} onChange={onFile} aria-hidden="true" />
      <input ref={galleryRef} type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif" className="sr-only" tabIndex={-1} onChange={onFile} aria-hidden="true" />

      {error && (
        <div className="no-print mb-5 flex items-start gap-3 rounded-2xl border border-bad-100 bg-bad-50 p-4 text-sm text-bad" role="alert">
          <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
          <p className="flex-1 font-medium">{error}</p>
          <button type="button" onClick={() => setError(null)} className="rounded-lg p-1 hover:bg-bad-100" aria-label="Tutup pesan">
            <X className="size-4" />
          </button>
        </div>
      )}

      {phase.name === "siap" && (
        <div className="animate-fade-up">
          <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
            <section className="rounded-3xl border border-concrete-200 bg-white p-5 shadow-soft sm:p-7" aria-labelledby="judul-foto">
              {submit ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl bg-brand-50 px-4 py-3">
                  <div>
                    <p className="text-xs font-bold tracking-wide text-brand-700 uppercase">Kolom yang difoto</p>
                    <p id="judul-foto" className="text-xl font-extrabold text-ink">
                      {submit.kolomLabel} · {submit.columnSize} × {submit.columnSize} cm
                    </p>
                  </div>
                  <button type="button" onClick={submit.onCancel} className="text-sm font-semibold text-ink-3 underline underline-offset-2 hover:text-ink">
                    Ganti kolom
                  </button>
                </div>
              ) : (
              <>
              <h2 id="judul-foto" className="text-xl font-extrabold tracking-tight text-ink">1. Pilih ukuran kolom</h2>
              <div className="mt-4 grid grid-cols-3 gap-2" role="radiogroup" aria-label="Ukuran kolom">
                {COLUMN_SIZES.map((s) => (
                  <button
                    key={s.value}
                    type="button"
                    role="radio"
                    aria-checked={columnSize === s.value}
                    onClick={() => setColumnSize(s.value)}
                    className={`h-12 rounded-xl border text-sm font-bold transition-colors ${
                      columnSize === s.value
                        ? "border-brand bg-brand-50 text-brand-700 ring-1 ring-brand"
                        : "border-concrete-200 bg-white text-ink-2 hover:border-concrete-400"
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-concrete-500">Paling umum di rumah 1 lantai: 15 × 15 cm.</p>
              </>
              )}

              <h2 className="mt-8 text-xl font-extrabold tracking-tight text-ink">{submit ? "Foto tulangan kolom" : "2. Foto tulangan kolom"}</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => cameraRef.current?.click()}
                  disabled={preparing}
                  className="group flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl bg-brand px-4 py-5 text-white shadow-soft transition-colors hover:bg-brand-600 disabled:opacity-60"
                >
                  {preparing ? <Loader2 className="size-7 animate-spin" aria-hidden="true" /> : <Camera className="size-7" aria-hidden="true" />}
                  <span className="text-base font-bold">{preparing ? "Menyiapkan foto…" : "Buka kamera"}</span>
                  <span className="text-xs text-white/80">Foto langsung di lokasi</span>
                </button>
                <button
                  type="button"
                  onClick={() => galleryRef.current?.click()}
                  disabled={preparing}
                  className="flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-concrete-300 bg-concrete-50 px-4 py-5 text-ink transition-colors hover:border-brand hover:bg-brand-50 disabled:opacity-60"
                >
                  <ImagePlus className="size-7 text-ink-3" aria-hidden="true" />
                  <span className="text-base font-bold">Pilih dari galeri</span>
                  <span className="text-xs text-concrete-500">JPG, PNG, atau WebP</span>
                </button>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-concrete-500">
                {submit
                  ? "Foto dikecilkan di HP sebelum dikirim. Setelah kamu tekan Kirim, foto disimpan untuk laporan rumah ini dan tinjauan tenaga ahli saja."
                  : "Foto dikecilkan di HP sebelum dikirim, dianalisis, lalu dibuang. CekCor tidak menyimpan foto."}
              </p>
            </section>

            <aside className="rounded-3xl border border-concrete-200 bg-concrete-50 p-5 sm:p-7" aria-labelledby="judul-tips">
              <h2 id="judul-tips" className="text-base font-extrabold text-ink">Supaya hasilnya akurat</h2>
              <ul className="mt-4 space-y-4">
                {TIPS.map((t) => (
                  <li key={t.title} className="flex gap-3">
                    {tipImages[t.image] ? (
                      <Image
                        src={tipImages[t.image]!}
                        alt=""
                        width={160}
                        height={160}
                        className="size-20 shrink-0 rounded-xl object-cover ring-1 ring-concrete-200"
                      />
                    ) : (
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white text-brand ring-1 ring-concrete-200">
                        <t.icon className="size-4.5" aria-hidden="true" />
                      </span>
                    )}
                    <span>
                      <span className="block text-sm font-bold text-ink">{t.title}</span>
                      <span className="block text-sm leading-relaxed text-ink-3">{t.text}</span>
                    </span>
                  </li>
                ))}
              </ul>
              <a
                href="/kartu-ukur-cekcor.svg"
                download
                className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-concrete-300 bg-white text-sm font-bold text-ink transition-colors hover:border-ink-3"
              >
                <Download className="size-4" aria-hidden="true" />
                Unduh kartu ukur (cetak A4)
              </a>
            </aside>
          </div>

          {!submit && (
          <section id="contoh" className="mt-12 scroll-mt-24" aria-labelledby="judul-contoh">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 id="judul-contoh" className="text-xl font-extrabold tracking-tight text-ink">Belum di lokasi? Coba contoh</h2>
                <p className="mt-1 text-sm text-ink-3">Lihat cara CekCor menilai tiga kondisi yang sering ditemui.</p>
              </div>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-3">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={(e) => runSample(s, e.currentTarget.querySelector("svg"))}
                  className="group flex items-center gap-4 rounded-2xl border border-concrete-200 bg-white p-4 text-left shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand/50 sm:flex-col sm:items-stretch"
                >
                  <span className="flex h-28 w-20 shrink-0 items-center justify-center rounded-xl bg-concrete-50 sm:h-44 sm:w-full">
                    <RebarIllustration scene={s.scene} className="h-full w-auto py-2" title={`Ilustrasi ${s.title}`} />
                  </span>
                  <span className="flex-1">
                    <span className="block text-base font-bold text-ink">{s.title}</span>
                    <span className="mt-0.5 block text-sm text-ink-3">{s.caption}</span>
                    <span className="mt-2 inline-flex items-center gap-1 text-sm font-bold text-brand">
                      Lihat hasil
                      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </section>
          )}
        </div>
      )}

      {(phase.name === "preview" || phase.name === "loading") && (
        <div className="mx-auto max-w-xl animate-fade-up">
          <div className="relative overflow-hidden rounded-3xl border border-concrete-200 bg-ink shadow-lift">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={phase.image.previewUrl}
              alt="Pratinjau foto tulangan kolom"
              className={`max-h-[60vh] w-full object-contain transition-opacity ${phase.name === "loading" ? "opacity-70" : ""}`}
            />
            {phase.name === "loading" && (
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="absolute inset-x-0 h-1.5 animate-scan bg-gradient-to-r from-transparent via-brand to-transparent shadow-[0_0_24px_4px_rgb(10_76_176/0.6)]" />
              </div>
            )}
          </div>

          {phase.name === "preview" ? (
            <>
              <p className="mt-4 text-center text-sm text-ink-3">
                Pastikan kartu ukur atau meteran dan sengkang terlihat jelas. Kolom {columnSize} × {columnSize} cm.
              </p>
              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => analyze(phase.image)}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-5 text-base font-bold text-white shadow-soft transition-colors hover:bg-brand-600"
                >
                  Periksa foto ini
                  <ArrowRight className="size-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={reset}
                  className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-concrete-300 bg-white px-5 text-base font-bold text-ink transition-colors hover:bg-concrete-50"
                >
                  Ganti foto
                </button>
              </div>
            </>
          ) : (
            <div className="mt-6 text-center" role="status" aria-live="polite">
              <Loader2 className="mx-auto size-7 animate-spin text-brand" aria-hidden="true" />
              <p className="mt-3 text-base font-bold text-ink">{LOADING_STEPS[stepIdx]}</p>
              <p className="mt-1 text-sm text-concrete-500">Biasanya 5–20 detik, tergantung sinyal.</p>
              <button type="button" onClick={cancel} className="mt-4 text-sm font-semibold text-ink-3 underline underline-offset-2 hover:text-ink">
                Batalkan
              </button>
            </div>
          )}
        </div>
      )}

      {phase.name === "ukur" && (
        <MeasureStep
          key={phase.image.url}
          image={phase.image}
          extraction={phase.extraction}
          columnSize={phase.sample ? 15 : columnSize}
          sampleTitle={phase.sample?.title}
          onDone={finishMeasure}
          onBack={backFromMeasure}
        />
      )}

      {phase.name === "hasil" && submit && (
        <div className="no-print mb-6 rounded-2xl border border-brand-100 bg-brand-50 p-4 sm:p-5">
          {phase.report.overall === "FOTO_ULANG" || !phase.captured ? (
            <p className="text-sm font-semibold text-ink-2">Foto ini perlu diulang dulu sebelum bisa dikirim.</p>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="flex items-center gap-2 text-base font-extrabold text-ink">
                  <CheckCircle2 className="size-5 text-brand" aria-hidden="true" />
                  Kirim hasil kolom {submit.kolomLabel}
                </p>
                <p className="mt-0.5 text-sm text-ink-3">
                  {phase.report.overall === "PERBAIKAN"
                    ? "Setelah dikirim, perbaiki bagian yang ditandai lalu foto ulang kolom ini."
                    : phase.report.overall === "MEMENUHI" && phase.report.checks.every((c) => c.status === "MEMENUHI")
                      ? "Semua bagian memenuhi. Setelah dikirim, kolom ini langsung berstatus boleh dicor."
                      : "Ada bagian yang perlu dipastikan. Jangan dicor dulu sampai tenaga ahli mengonfirmasi di link ini."}
                </p>
              </div>
              <button
                type="button"
                onClick={send}
                disabled={sending}
                className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-5 text-base font-bold text-white shadow-soft hover:bg-brand-600 disabled:opacity-60"
              >
                {sending ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Send className="size-4" aria-hidden="true" />}
                {sending ? "Mengirim…" : "Kirim"}
              </button>
            </div>
          )}
        </div>
      )}

      {phase.name === "hasil" && (
        <ResultView
          report={phase.report}
          source={phase.sample ? "contoh" : "ai"}
          imageUrl={phase.imageUrl}
          sampleTitle={phase.sample?.title}
          onReset={reset}
        />
      )}
    </div>
  );
}
