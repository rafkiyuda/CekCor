"use client";

import Link from "next/link";
import type { ComponentProps, MouseEvent } from "react";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

/**
 * Link ke bagian halaman (mis. "/#kriteria"). Kalau sudah di halaman yang sama,
 * gulir langsung ke bagiannya; kalau beda halaman, pindah halaman seperti biasa.
 */
export function HashLink({ href, onClick, ...rest }: Props) {
  function handle(e: MouseEvent<HTMLAnchorElement>) {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    const [path, hash] = href.split("#");
    if (!hash) return;
    if (window.location.pathname !== (path || "/")) return;
    const el = document.getElementById(hash);
    if (!el) return;
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    history.pushState(null, "", `#${hash}`);
  }
  return <Link href={href} onClick={handle} {...rest} />;
}
