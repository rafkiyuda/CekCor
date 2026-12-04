# CekCor

Cek besi kolom sebelum dicor, cukup dari foto. Tukang memotret tulangan kolom praktis dengan kartu ukur atau meteran di sampingnya. AI menandai letak sengkang dan sambungan, program menghitung jaraknya dari kotak 1 cm di kartu ukur, tukang memastikan titiknya pas, lalu **aturan tetap** menilai hasilnya:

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
  - langkah **periksa titik ukur**: titik usulan AI bisa digeser, ditambah, atau dihapus; skala otomatis dari kartu ukur atau kalibrasi manual (dua titik + jarak, untuk meteran);
  - hasil per bagian, lengkap dengan saran perbaikan;
  - bagikan ke WhatsApp, salin teks, atau cetak/simpan PDF.
- **Ruang kerja pilot** (`/ruang-kerja`), sesuai alur pilot di PRD:
  - **Tim pilot** login, mendaftarkan rumah (nama pemilik, jumlah kolom, ukuran kolom), lalu mendapat dua link;
  - **Tukang** membuka link rumah (`/t/...`), tanpa akun: pilih kolom, foto, periksa titik ukur, kirim;
  - **Tenaga ahli** login dan melihat antrean: foto bertanda, angka ukur, usulan sistem, lalu memutuskan *boleh dicor* atau *perlu perbaikan* + catatan;
  - **Pemilik rumah** membuka link laporan (`/laporan/...`), tanpa akun: ringkasan, foto, dan status tiap kolom. Tim bisa mengirimnya lewat WhatsApp.
- **Tiga contoh ilustrasi**, supaya alurnya bisa dicoba tanpa kamera dan tanpa kunci API.
- **Slot gambar**: bagian Cara kerja, Untuk siapa, dan panduan foto memakai `public/images/*.webp` kalau ada. Nama file dan prompt-nya ada di `docs/PROMPT_GAMBAR.md`.
- **Kartu ukur siap cetak** (`/kartu-ukur-cekcor.svg`): ukuran asli A4, dengan garis kalibrasi 10 cm.

## Cara kerja penilaian

Sistemnya **hibrida**: AI tidak pernah menghitung cm.

1. `src/lib/gemini.ts`: Gemini **membaca dan menandai**. Hasilnya JSON terstruktur (divalidasi Zod) berisi kotak kartu ukur, titik sengkang, ujung sambungan (koordinat 0–1000), jumlah besi, diameter, kait, dan kualitas foto.
2. `src/lib/scale.ts`: kode mendeteksi skala dari kotak 1 cm kartu ukur di dalam kotak usulan AI (profil terang-gelap di 15 jalur, lalu kemiringan regresi). Uji pada gambar buatan: selisih ≤ 1,5%. Kalau gagal atau pakai meteran, pengguna mengkalibrasi manual.
3. `src/components/cek/MeasureStep.tsx`: tukang memeriksa titik usulan AI, menggeser yang meleset, lalu jarak sengkang dan panjang sambungan dihitung dari titik tersebut.
4. `src/lib/rules.ts`: `precheck` menolak foto yang tidak layak, lalu `evaluate` menilai dengan aturan dari PRD v0.3. Setiap hasil diberi label "diukur" atau "dibaca AI".
   - **Batas maksimal** (jarak sengkang), dengan B = S + T:
     - x + U ≤ B → memenuhi;
     - x − U > B → perbaikan;
     - selain itu → cek ahli.
   - **Batas minimal** (sambungan), dengan B = S − T: kebalikannya.
   - **Jumlah besi, diameter, dan kait** tidak punya toleransi. Kalau AI kurang yakin, statusnya jadi cek ahli.
   - Foto tanpa kartu ukur atau meteran → diminta **foto ulang**.
5. `src/lib/criteria.ts`: semua angka kriteria, toleransi (ACI 117 lewat SNI 6880:2016), ketidakpastian ukur (U), dan sumber ada di satu file. Kalau dosen Teknik Sipil mengubah angkanya, cukup ubah file ini.

> **Penting:** nilai U (sengkang 0,42 cm; sambungan 3,2 cm) masih **dari simulasi**. Ganti dengan hasil uji banding meteran pada 30–50 foto sebelum pilot.

## Menjalankan di komputer

Butuh Node.js 20 atau lebih baru.

```bash
npm install
cp .env.example .env.local   # lalu isi GEMINI_API_KEY
npm run dev                  # http://localhost:3000
```

Tanpa `GEMINI_API_KEY`, situs tetap jalan. Contoh ilustrasi bisa dicoba, dan unggah foto asli akan menampilkan pesan bahwa analisis AI belum aktif.

**Ruang kerja di komputer sendiri:** tanpa Supabase, data disimpan di folder `.data/` (tidak di-commit). Isi `CEKCOR_SESSION_SECRET`, `CEKCOR_TIM_PASSWORD`, dan `CEKCOR_AHLI_PASSWORD` di `.env.local`. Untuk mencoba alur kirim tanpa kunci Gemini, isi `CEKCOR_MOCK_AI=1`: server memakai hasil baca tiruan (hanya aktif di development).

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
| `SUPABASE_URL` | Ya, untuk ruang kerja | Supabase → Project Settings → API → Project URL. |
| `SUPABASE_SERVICE_ROLE_KEY` | Ya, untuk ruang kerja | Supabase → Project Settings → API → `service_role` (rahasia, hanya server). |
| `CEKCOR_SESSION_SECRET` | Ya, untuk ruang kerja | Acak, minimal 32 karakter. Untuk sesi login dan tanda tangan hasil baca AI. |
| `CEKCOR_TIM_PASSWORD` | Ya, untuk ruang kerja | Password login peran tim pilot (minimal 8 karakter). |
| `CEKCOR_AHLI_PASSWORD` | Ya, untuk ruang kerja | Password login peran tenaga ahli (minimal 8 karakter). |
| `CEKCOR_MOCK_AI` | Tidak | `1` = hasil baca tiruan saat Gemini kosong. Hanya development, diabaikan di produksi. |

## Deploy ke Vercel

1. Import repo ini di [vercel.com/new](https://vercel.com/new). `vercel.json` sudah mengunci framework ke Next.js.
2. Isi Environment Variables: minimal `GEMINI_API_KEY`, dan `NEXT_PUBLIC_SITE_URL` setelah domainnya ada.
3. Klik deploy.

### Menyiapkan ruang kerja (Supabase)

1. Buat proyek gratis di [supabase.com](https://supabase.com) (region Singapore paling dekat).
2. Buka **SQL Editor → New query**, tempel isi `supabase/schema.sql`, lalu **Run**. Ini membuat tabel `rumah`, `kolom`, `pemeriksaan` dan bucket foto privat `foto-kolom`.
3. Buka **Project Settings → API**, salin **Project URL** dan **service_role key**.
4. Di Vercel → Settings → Environment Variables, isi `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CEKCOR_SESSION_SECRET`, `CEKCOR_TIM_PASSWORD`, `CEKCOR_AHLI_PASSWORD`.
   Buat secret dengan: `node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"`.
5. Redeploy, lalu buka `/ruang-kerja`.

## Keamanan dan privasi

- Kunci API hanya ada di server (`server-only`).
- Endpoint `/api/analisis` mengamankan dirinya dengan:
  - menolak permintaan dari situs lain (cek `Origin`);
  - membatasi jumlah permintaan per IP;
  - membatasi ukuran foto (3 MB setelah dikompres);
  - mengecek tipe file asli dari isi file (magic bytes), bukan dari nama file;
  - memvalidasi input dan output dengan Zod.
- Header keamanan dipasang di `next.config.ts`: CSP, `X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy` (kamera hanya untuk situs ini), dan HSTS.
- **Cek cepat (`/cek`)**: foto tidak disimpan, hanya diteruskan ke Gemini untuk dianalisis.
- **Ruang kerja**:
  - foto kolom disimpan di bucket Supabase **privat** dan hanya disajikan lewat server: untuk tim/ahli yang login, atau lewat link rumah yang sama (`?akses=token`);
  - semua tabel memakai RLS tanpa policy, jadi hanya server (service role) yang bisa membaca;
  - link tukang dan pemilik memakai token acak 144-bit; halaman itu `noindex` dan `no-referrer`;
  - login per peran memakai cookie `HttpOnly` + `SameSite=Lax` yang ditandatangani HMAC, berlaku 7 hari; percobaan login dibatasi per IP;
  - hasil baca AI ditandatangani server bersama hash fotonya; kiriman tukang ditolak kalau hasil baca diubah atau fotonya ditukar;
  - penilaian dihitung ulang di server dari hasil baca + titik ukur, bukan diambil dari browser;
  - setiap Server Action dan Route Handler mengecek peran sendiri (tim: daftar rumah; ahli: memutuskan).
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
    api/pemeriksaan/      tukang mengirim hasil kolom
    api/foto/[id]/        foto kolom (dicek aksesnya)
    ruang-kerja/          login, ringkasan, rumah, periksa (tenaga ahli)
    t/[token]/            halaman tukang per rumah
    laporan/[token]/      laporan pemilik rumah
    opengraph-image.tsx   gambar pratinjau link (WhatsApp, dll.)
  components/             UI (Navbar, Footer, ilustrasi tulangan, hasil)
  lib/
    criteria.ts           angka kriteria, toleransi, sumber
    rules.ts              aturan penilaian
    scale.ts              deteksi skala dari kartu ukur
    geometry.ts           geometri ilustrasi contoh
    gemini.ts             panggilan AI (server)
    workflow.ts           tipe rumah/kolom/pemeriksaan dan status kolom
    server/               sesi login, penyimpanan (Supabase/lokal), tanda tangan
    image.ts              kompres foto di browser
    samples.ts            contoh ilustrasi
public/kartu-ukur-cekcor.svg
docs/PROMPT_GAMBAR.md     prompt gambar AI untuk slot gambar
supabase/schema.sql       skema database ruang kerja
```
