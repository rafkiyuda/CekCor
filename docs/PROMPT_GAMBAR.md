# Prompt gambar AI (opsional)

Situs sudah lengkap tanpa gambar tambahan. Logo, ilustrasi tulangan, mockup HP, kartu ukur, dan gambar pratinjau link semuanya dibuat dengan kode (SVG/CSS), jadi tajam di semua layar dan ringan dibuka di HP.

Prompt di bawah untuk kalau kalian ingin menambah foto atau logo versi lebih artistik. Bisa dipakai di Midjourney, Ideogram, DALL·E, Gemini, atau sejenisnya.

**Aturan penting:**
- **Jangan pakai foto AI sebagai bukti, data uji akurasi, atau "hasil nyata".** Untuk uji banding, pakai foto asli dari lapangan.
- Jangan pakai logo BTN, Kementerian PKP, atau lembaga lain tanpa izin.

---

## 1. Logo (versi artistik)

```
Minimal flat vector logo mark for "CekCor", an Indonesian construction-tech app that checks steel rebar in concrete columns before pouring. Symbol: a rounded square in deep navy (#0E1A2B) containing two vertical white steel bars crossed by three horizontal safety-orange (#F26B1D) stirrups, the top stirrup ending in a short 135-degree hook. Clean geometric lines, no gradients, no text, centered, high contrast, works at 32px favicon size, white background, SVG style.
```

Wordmark (kalau perlu versi dengan tulisan):

```
Wordmark "CekCor" in a bold geometric sans-serif similar to Plus Jakarta Sans ExtraBold, "Cek" in deep navy #0E1A2B and "Cor" in safety orange #F26B1D, tight letter spacing, placed to the right of the logo mark described above, flat vector, white background, no effects.
```

Pasang di: ganti isi `LogoMark` di `src/components/Logo.tsx` dan `src/app/icon.svg`.

## 2. Foto hero: tukang memotret kolom

```
Documentary-style photo, Indonesian construction worker in his 40s wearing a faded t-shirt and a yellow helmet, holding a smartphone up to photograph a freshly tied steel rebar column cage (4 vertical bars, square stirrups) before concrete is poured, on a small one-storey brick house construction site in a Javanese village. A small black-and-white checkered measuring card is clipped to the rebar. Soft morning light, shallow depth of field, focus on the phone screen and rebar, natural colors, realistic, 35mm lens, no text, no logos.
```

Rasio 4:5 untuk HP atau 16:10 untuk desktop. Simpan sebagai `public/images/hero.jpg` (maks. ±250 KB, format WebP/JPG). Kalau mau dipasang, kabari dan gambarnya dimasukkan dengan `next/image` di bagian hero.

## 3. Close-up tulangan kolom dengan kartu ukur

```
Close-up realistic photo of a reinforced concrete column rebar cage on an Indonesian house site before pouring: four 10 mm deformed steel bars, 8 mm square stirrups spaced evenly about 15 cm apart with 135-degree hooks, tied with black wire, standing on a concrete sloof. A black-and-white checkered measuring card (2 columns x 10 rows of 1 cm squares) is attached vertically next to the bars. Straight-on frontal view, even daylight, red brick wall partly built behind, sharp focus, no text.
```

Cocok untuk bagian "Cara kerja" atau slide pitch. Ini **ilustrasi**, bukan data uji.

## 4. Suasana: pemilik rumah dan fasilitator

```
Warm documentary photo of an Indonesian homeowner (woman in hijab, 30s) and a housing program facilitator (man with a clipboard and lanyard) looking together at a smartphone showing a simple checklist with green and orange status labels, standing in front of a half-built one-storey brick house with exposed rebar columns. Natural light, candid, hopeful mood, realistic, no readable text on the phone, no logos.
```

Cocok untuk bagian "Untuk siapa" atau materi pitch.

---

## Warna dan font (untuk konsistensi desain)

| Nama | Hex | Dipakai untuk |
|---|---|---|
| Ink (navy) | `#0E1A2B` | teks utama, latar gelap |
| Safety orange | `#F26B1D` | aksen, tombol utama |
| Concrete | `#ECEEF1` | latar abu-abu |
| Hijau | `#138A4F` | memenuhi kriteria |
| Kuning tua | `#A76A10` | perlu cek ahli |
| Merah | `#C2362B` | perlu perbaikan |

Font: **Plus Jakarta Sans**, buatan desainer Indonesia dan gratis di Google Fonts.
