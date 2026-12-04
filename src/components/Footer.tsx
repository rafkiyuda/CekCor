import Link from "next/link";
import { Logo } from "./Logo";
import { HashLink } from "./HashLink";

export function Footer() {
  return (
    <footer className="no-print border-t border-concrete-200 bg-concrete-50">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="max-w-sm">
          <Logo className="h-9 w-auto" />
          <p className="mt-3 text-sm leading-relaxed text-concrete-600">
            Pemeriksaan foto tulangan kolom praktis sebelum dicor, untuk rumah swadaya yang lebih aman.
            Dikembangkan dalam BTN Housingpreneur Batch 3.
          </p>
        </div>
        <div>
          <p className="text-sm font-bold text-ink">Produk</p>
          <ul className="mt-3 space-y-2 text-sm text-concrete-600">
            <li>
              <Link className="hover:text-ink" href="/cek">
                Cek kolom
              </Link>
            </li>
            <li>
              <Link className="hover:text-ink" href="/ruang-kerja">
                Ruang kerja tim pilot
              </Link>
            </li>
            <li>
              <a className="hover:text-ink" href="/kartu-ukur-cekcor.svg" download>
                Unduh kartu ukur
              </a>
            </li>
            <li>
              <HashLink className="hover:text-ink" href="/#kriteria">
                Kriteria dan sumber
              </HashLink>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold text-ink">Penting</p>
          <p className="mt-3 text-sm leading-relaxed text-concrete-600">
            CekCor hanya memeriksa tulangan kolom yang terlihat di foto. Hasilnya bukan pengganti pemeriksaan
            tenaga ahli. Kriteria masih menunggu konfirmasi dosen Teknik Sipil.
          </p>
        </div>
      </div>
      <div className="border-t border-concrete-200">
        <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-concrete-500 sm:px-6">
          © 2026 Tim CekCor. Prototipe untuk keperluan uji coba.
        </p>
      </div>
    </footer>
  );
}
