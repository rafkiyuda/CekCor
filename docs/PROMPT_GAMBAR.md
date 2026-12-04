# Prompt gambar AI

Situs sudah punya **slot gambar** di beberapa bagian. Selama file gambarnya belum ada, slot menampilkan ilustrasi cadangan (kotak blueprint + ikon), jadi situs tetap rapi. Begitu file dengan nama yang benar ditaruh di `public/images/`, gambarnya langsung dipakai setelah build/deploy ulang. Kode tidak perlu diubah.

**Cara pakai:**
1. Salin **gaya dasar** di bawah, lalu tempel prompt gambar yang mau dibuat di belakangnya.
2. Buat dengan rasio yang tertulis (Midjourney: tambahkan `--ar 4:3` dan sejenisnya).
3. Simpan sebagai **WebP** (atau JPG) dengan nama file persis seperti di tabel, ukuran maks. ±200 KB. Kompres di [squoosh.app](https://squoosh.app) kalau perlu.
4. Taruh di `public/images/`, lalu commit dan push.

**Aturan penting:**
- Gambar ini **ilustrasi**. Jangan dipakai sebagai bukti, data uji akurasi, atau "hasil nyata". Untuk uji banding, pakai foto lapangan asli.
- Jangan ada logo BTN, Kementerian PKP, atau lembaga lain. Jangan ada tulisan di gambar (AI sering salah eja).
- Cek hasilnya: besi kolom harus **4 batang tegak** dengan **sengkang kotak** melingkar; jari dan wajah harus wajar. Kalau aneh, ulangi.

---

## Gaya dasar (tempel di depan setiap prompt)

Supaya semua gambar terlihat satu keluarga, pakai gaya ilustrasi yang sama:

```
Clean semi-flat editorial illustration, soft grain texture, warm natural light, Indonesian village context, friendly and respectful depiction of working people, limited color palette: deep navy #0E1A2B, royal blue #0A4CB0, signal red #D30001 used sparingly as accent, concrete grey #ECEEF1, warm skin tones, off-white background. Simple shapes, no outlines on background, subtle shadows. No text, no letters, no numbers, no logos, no watermark.
```

---

## 1. Cara kerja (halaman utama), 4 gambar

Rasio **4:3** (mis. 1200 × 900). Tampil di kartu langkah 1–4.

| File | Isi |
|---|---|
| `cara-kerja-1-foto.webp` | Tukang memotret kolom dengan kartu ukur |
| `cara-kerja-2-ukur.webp` | Layar HP dengan titik-titik di sengkang |
| `cara-kerja-3-ahli.webp` | Tenaga ahli memeriksa dari laptop |
| `cara-kerja-4-laporan.webp` | Pemilik rumah membaca laporan di HP |

**cara-kerja-1-foto.webp**
```
An Indonesian construction worker in his 40s, faded t-shirt and yellow helmet, holding a smartphone up to photograph a freshly tied steel rebar column cage before concrete is poured: four vertical bars with evenly spaced square stirrups. A small black-and-white checkered measuring card is clipped vertically next to the bars. Half-built red brick one-storey house in the background, morning light. Medium shot from the side.
```

**cara-kerja-2-ukur.webp**
```
Close-up of a hand holding a smartphone. On the screen: a photo of a vertical rebar column cage with small blue dots placed on each stirrup and thin dashed lines between the dots, and a small black-and-white checkered card beside the bars marked with a short red line. Blurred construction site background. The screen UI is minimal and has no readable text.
```

**cara-kerja-3-ahli.webp**
```
A civil engineer (Indonesian woman in her 30s, hijab, glasses) sitting at a simple desk with a laptop, calmly reviewing a photo of a rebar column with blue measurement dots on the screen, one hand on the trackpad, a coffee cup and rolled drawings on the desk. Small office with a window, daylight. Three-quarter view. No readable text on the screen.
```

**cara-kerja-4-laporan.webp**
```
An Indonesian homeowner (woman in her 50s, simple batik dress) standing in front of her half-built brick house, smiling with relief while looking at her smartphone. The phone screen shows a simple list of rows with small green check icons and one orange icon, no readable text. Exposed rebar columns of the house visible behind her, afternoon light.
```

---

## 2. Untuk siapa (halaman utama), 4 gambar

Rasio **1:1** (mis. 800 × 800). Tampil di atas kartu peran.

| File | Isi |
|---|---|
| `peran-tukang.webp` | Tukang |
| `peran-pemilik.webp` | Pemilik rumah |
| `peran-fasilitator.webp` | Fasilitator BSPS |
| `peran-bank.webp` | Petugas bank / penyalur dana |

**peran-tukang.webp**
```
Portrait of an Indonesian mason in his 40s tying steel wire on a rebar column cage with pliers, focused expression, yellow helmet, sleeves rolled up. Simple off-white background with a soft grey circle behind him. Upper-body composition, centered.
```

**peran-pemilik.webp**
```
Portrait of an Indonesian homeowner couple in their 40s standing proudly in front of the brick walls of their unfinished one-storey house, the husband holding a smartphone, the wife smiling. Simple off-white background with a soft grey circle behind them. Upper-body composition, centered.
```

**peran-fasilitator.webp**
```
Portrait of a young Indonesian field facilitator (man in his late 20s, plain polo shirt, lanyard without text, clipboard in one hand) looking at a tablet, a row of small village houses under construction faintly behind him. Simple off-white background with a soft grey circle behind him. Upper-body composition, centered.
```

**peran-bank.webp**
```
Portrait of an Indonesian bank loan officer (woman in her 30s, neat blazer, hijab) at a desk reviewing a printed report with photos of rebar columns and green check marks, a small model house on the desk. No bank logo, no readable text. Simple off-white background with a soft grey circle behind her. Upper-body composition, centered.
```

---

## 3. Panduan foto (halaman Cek kolom dan link tukang), 4 gambar

Rasio **1:1** (mis. 400 × 400). Tampil kecil di samping tiap tips, jadi buat **sederhana dan jelas**. Ini membantu tukang yang kurang lancar membaca.

| File | Tips |
|---|---|
| `panduan-kartu.webp` | Pasang kartu ukur di samping besi |
| `panduan-jarak.webp` | Foto dari jarak 1–1,5 m, kolom terlihat utuh |
| `panduan-tegak.webp` | HP tegak lurus, tidak miring |
| `panduan-terang.webp` | Cahaya cukup, tidak buram |

**panduan-kartu.webp**
```
Simple instructional illustration: a vertical rebar column cage (four bars, square stirrups) and a hand clipping a small black-and-white checkered card vertically onto one of the main bars. A small green check badge in the corner. Plain off-white background, very simple, large shapes, readable at small size.
```

**panduan-jarak.webp**
```
Simple instructional illustration seen from the side: a person standing about one and a half meters in front of a rebar column, holding a phone at chest height, a dashed line from the phone to the column showing the whole column fits in view. A small green check badge in the corner. Plain off-white background, very simple, large shapes, readable at small size.
```

**panduan-tegak.webp**
```
Simple instructional illustration: two small phones side by side, the left phone held straight and parallel to a rebar column with a green check badge, the right phone tilted at an angle with a red cross badge. Plain off-white background, very simple, large shapes, readable at small size.
```

**panduan-terang.webp**
```
Simple instructional illustration: two small photo frames of a rebar column side by side, the left one sharp and well lit with a sun icon and a green check badge, the right one dark and blurry with a red cross badge. Plain off-white background, very simple, large shapes, readable at small size.
```

---

## Logo

Sudah memakai logo resmi tim (rumah + centang, "Cek" biru, "Cor" merah):
- `public/logo-cekcor.png`: logo lengkap;
- `public/logo-mark.png`: ikon saja;
- `src/app/icon.png` dan `src/app/apple-icon.png`: favicon dan ikon layar utama HP.

## Warna dan font

| Nama | Hex | Dipakai untuk |
|---|---|---|
| Ink (navy) | `#0E1A2B` | teks utama, latar gelap |
| Biru logo | `#003D93` | logo, hover tombol |
| Biru utama | `#0A4CB0` | tombol utama, aksen |
| Merah logo | `#D30001` | logo, sorotan judul |
| Concrete | `#ECEEF1` | latar abu-abu |
| Hijau | `#138A4F` | memenuhi kriteria / boleh dicor |
| Kuning tua | `#A76A10` | perlu cek ahli |
| Merah status | `#C2362B` | perlu perbaikan |

Font: **Plus Jakarta Sans**, buatan desainer Indonesia dan gratis di Google Fonts.
