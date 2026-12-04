"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

/**
 * Tombol salin link + kirim lewat WhatsApp. Alamat situs diambil dari browser,
 * jadi link selalu cocok dengan domain yang sedang dipakai.
 */
export function ShareLink({
  path,
  waText,
  waNumber,
  label,
}: {
  path: string;
  /** Teks pesan; "{link}" diganti dengan link lengkap. */
  waText: string;
  waNumber?: string | null;
  label: string;
}) {
  const [copied, setCopied] = useState(false);
  const full = () => `${window.location.origin}${path}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(full());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function wa() {
    const text = waText.replace("{link}", full());
    const url = `https://wa.me/${waNumber ?? ""}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={wa}
        className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#1f9d55] px-4 text-sm font-bold text-white transition-colors hover:bg-[#188647]"
      >
        <Share2 className="size-4" aria-hidden="true" />
        {label}
      </button>
      <button
        type="button"
        onClick={copy}
        className="inline-flex h-10 items-center gap-2 rounded-xl border border-concrete-300 bg-white px-4 text-sm font-semibold text-ink transition-colors hover:bg-concrete-50"
      >
        {copied ? <Check className="size-4 text-ok" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
        {copied ? "Tersalin" : "Salin link"}
      </button>
    </div>
  );
}
