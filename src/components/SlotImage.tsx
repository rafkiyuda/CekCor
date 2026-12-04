import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { imageSrc } from "@/lib/server/images";

/**
 * Bingkai gambar dengan rasio tetap. Memakai public/images/{name} kalau ada,
 * kalau belum ada menampilkan ilustrasi cadangan bergaya blueprint + ikon.
 */
export function SlotImage({
  name,
  alt,
  icon: Icon,
  ratio = "aspect-[4/3]",
  sizes = "(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw",
  className = "",
  tone = "brand",
}: {
  name: string;
  alt: string;
  icon: LucideIcon;
  ratio?: string;
  sizes?: string;
  className?: string;
  tone?: "brand" | "ink";
}) {
  const src = imageSrc(name);
  return (
    <div className={`relative overflow-hidden ${ratio} ${className}`}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover" />
      ) : (
        <div
          className={`bg-blueprint absolute inset-0 flex items-center justify-center ${
            tone === "brand" ? "bg-brand-50 text-brand" : "bg-ink text-white"
          }`}
          role="img"
          aria-label={alt}
        >
          <span
            className={`inline-flex size-16 items-center justify-center rounded-2xl shadow-soft ${
              tone === "brand" ? "bg-white" : "bg-white/10"
            }`}
          >
            <Icon className="size-8" aria-hidden="true" />
          </span>
        </div>
      )}
    </div>
  );
}
