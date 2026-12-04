"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Menu, X, ScanLine } from "lucide-react";
import { Logo } from "./Logo";
import { HashLink } from "./HashLink";

const LINKS = [
  { href: "/#masalah", label: "Masalah" },
  { href: "/#cara-kerja", label: "Cara kerja" },
  { href: "/#kriteria", label: "Kriteria" },
  { href: "/#untuk-siapa", label: "Untuk siapa" },
  { href: "/#faq", label: "FAQ" },
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header
      className={`no-print sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300 ${
        scrolled || open
          ? "border-b border-concrete-200/80 bg-white/90 shadow-[0_1px_0_rgb(14_26_43/0.02)] backdrop-blur-md"
          : "border-b border-transparent bg-white/0"
      }`}
    >
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6" aria-label="Utama">
        <Link href="/" className="rounded-lg focus-visible:outline-2 focus-visible:outline-brand" onClick={() => setOpen(false)}>
          <Logo className="h-8 w-auto sm:h-9" priority />
          <span className="sr-only">Beranda</span>
        </Link>

        <ul className="hidden items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <HashLink
                href={l.href}
                className="rounded-lg px-3 py-2 text-sm font-medium text-ink-3 transition-colors hover:bg-concrete-100 hover:text-ink"
              >
                {l.label}
              </HashLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link
            href="/cek"
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white shadow-soft transition-colors hover:bg-brand-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
          >
            <ScanLine className="size-4" aria-hidden="true" />
            Cek kolom
          </Link>
          <button
            type="button"
            className="inline-flex size-10 items-center justify-center rounded-xl text-ink hover:bg-concrete-100 md:hidden"
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      <div
        id="menu-mobile"
        className={`overflow-hidden border-t border-concrete-100 bg-white transition-[max-height,opacity] duration-300 md:hidden ${
          open ? "max-h-96 opacity-100" : "pointer-events-none max-h-0 opacity-0"
        }`}
      >
        <ul className="space-y-1 px-4 py-3">
          {LINKS.map((l) => (
            <li key={l.href}>
              <HashLink
                href={l.href}
                onClick={() => setOpen(false)}
                tabIndex={open ? 0 : -1}
                className="block rounded-xl px-3 py-3 text-base font-semibold text-ink-2 hover:bg-concrete-50"
              >
                {l.label}
              </HashLink>
            </li>
          ))}
        </ul>
      </div>
    </header>
  );
}
