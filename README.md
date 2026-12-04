# CekCor

Cek besi kolom sebelum dicor, cukup dari foto. Tukang memotret tulangan kolom praktis dengan kartu ukur atau meteran di sampingnya. AI membaca ukurannya, lalu **aturan tetap** menilai hasilnya:

- **Memenuhi kriteria pemeriksaan**
- **Perlu cek ahli**
- **Perlu perbaikan**

Prototipe untuk BTN Housingpreneur Batch 3.

## Fitur

- **Landing page** (`/`): masalah dengan sumber data, cara kerja, tiga status, tabel kriteria beserta sumber, untuk siapa, dan FAQ.
- **Cek kolom** (`/cek`):
  - pilih ukuran kolom;
  - foto langsung dari kamera HP atau pilih dari galeri;
  - foto dikecilkan di browser sebelum dikirim;
  - hasil per bagian, lengkap dengan saran perbaikan;
  - bagikan ke WhatsApp, salin teks, atau cetak/simpan PDF.
- **Tiga contoh ilustrasi**, supaya alurnya bisa dicoba tanpa kamera dan tanpa kunci API.
- **Kartu ukur siap cetak** (`/kartu-ukur-cekcor.svg`): ukuran asli A4, dengan garis kalibrasi 10 cm.

## Cara kerja penilaian

1. `src/lib/gemini.ts`: Gemini **hanya mengukur**. Hasilnya JSON terstruktur berisi jumlah besi, diameter, jarak sengkang, kait, sambungan, dan kualitas foto. Output divalidasi dengan Zod.
2. `src/lib/rules.ts`: fungsi `evaluate` menilai dengan aturan dari PRD v0.3.
   - **Batas maksimal** (jarak sengkang), dengan B = S + T:
     - x + U ≤ B → memenuhi;
     - x − U > B → perbaikan;
     - selain itu → cek ahli.
   - **Batas minimal** (sambungan), dengan B = S − T: kebalikannya.
   - **Jumlah besi, diameter, dan kait** tidak punya toleransi. Kalau AI kurang yakin, statusnya jadi cek ahli.
   - Foto tanpa kartu ukur atau meteran → diminta **foto ulang**.
3. `src/lib/criteria.ts`: semua angka kriteria, toleransi (ACI 117 lewat SNI 6880:2016), ketidakpastian ukur (U), dan sumber ada di satu file. Kalau dosen Teknik Sipil mengubah angkanya, cukup ubah file ini.

> **Penting:** nilai U (sengkang 0,42 cm; sambungan 3,2 cm) masih **dari simulasi**. Ganti dengan hasil uji banding meteran pada 30–50 foto sebelum pilot.

## Menjalankan di komputer

Butuh Node.js 20 atau lebih baru.

```bash
npm install
cp .env.example .env.local   # lalu isi GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Tanpa `GEMINI_API_KEY`, situs tetap jalan. Contoh ilustrasi bisa dicoba, dan unggah foto asli akan menampilkan pesan bahwa analisis AI belum aktif.

Perintah lain:

```bash
npm run lint
npm run build && npm start
```

## Variabel lingkungan

| Nama | Wajib | Keterangan |
|---|---|---|
| `GEMINI_API_KEY` | Ya, untuk analisis foto asli | Dari [Google AI Studio](https://aistudio.google.com/apikey). Hanya dipakai di server, tidak pernah dikirim ke browser. |
| `GEMINI_MODEL` | Tidak | Default `gemini-flash-latest`. |
| `NEXT_PUBLIC_SITE_URL` | Tidak | URL situs setelah deploy, untuk metadata dan gambar pratinjau link. |
| `RATE_LIMIT_PER_10_MIN` | Tidak | Batas analisis per IP per 10 menit. Default 12. |

## Deploy ke Vercel

1. Import repo ini di [vercel.com/new](https://vercel.com/new).
2. Isi Environment Variables: minimal `GEMINI_API_KEY`, dan `NEXT_PUBLIC_SITE_URL` setelah domainnya ada.
3. Klik deploy. Tidak perlu pengaturan lain.

## Keamanan dan privasi

- Kunci API hanya ada di server (`server-only`).
- Endpoint `/api/analisis` mengamankan dirinya dengan:
  - menolak permintaan dari situs lain (cek `Origin`);
  - membatasi jumlah permintaan per IP;
  - membatasi ukuran foto (3 MB setelah dikompres);
  - mengecek tipe file asli dari isi file (magic bytes), bukan dari nama file;
  - memvalidasi input dan output dengan Zod.
- Header keamanan dipasang di `next.config.ts`: CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (kamera hanya untuk situs ini), dan HSTS.
- Foto tidak disimpan. Foto hanya diteruskan ke Gemini untuk dianalisis.
- Prompt AI menyuruh model mengabaikan tulisan di dalam foto, untuk mencegah prompt injection lewat gambar.
- Pembatas permintaan per IP disimpan di memori server. Di serverless, tiap instance punya batas sendiri, jadi untuk produksi pindahkan ke penyimpanan bersama (misalnya Upstash Redis).

## Batas pemeriksaan

CekCor hanya memeriksa tulangan kolom yang terlihat di foto. Yang tidak dinilai:

- mutu beton, tanah, pondasi, dinding, dan atap;
- angkur ke sloof dan ring balok.

Hasilnya bukan pengganti pemeriksaan tenaga ahli. Kriteria masih usulan dan menunggu ACC dosen Teknik Sipil.

## Struktur

```
src/
  app/
    page.tsx              landing page
    cek/page.tsx          halaman cek kolom
    api/analisis/route.ts endpoint analisis foto
    opengraph-image.tsx   gambar pratinjau link (WhatsApp, dll.)
  components/             UI (Navbar, Footer, ilustrasi tulangan, hasil)
  lib/
    criteria.ts           angka kriteria, toleransi, sumber
    rules.ts              aturan penilaian
    gemini.ts             panggilan AI (server)
    image.ts              kompres foto di browser
    samples.ts            contoh ilustrasi
public/kartu-ukur-cekcor.svg
docs/PROMPT_GAMBAR.md     prompt gambar AI (opsional)
```
