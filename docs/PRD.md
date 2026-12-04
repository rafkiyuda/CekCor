# PRD CekCor: Cek Tulangan Sebelum Dicor

Versi 0.4 · 4 Desember 2026 · Tim PIKAPI (BTN Housingpreneur Batch 3, Business Ideation)

## Ringkasan

CekCor adalah asisten pemeriksa tulangan di saku tukang. Tukang memotret rangka besi kolom praktis sebelum dicor lewat link di HP, tanpa install aplikasi dan tanpa akun. AI menandai letak sengkang dan ujung sambungan di foto, lalu kode mengukur jaraknya dalam cm dari kartu ukur. Aturan tetap memberi salah satu dari tiga status: **MEMENUHI KRITERIA PEMERIKSAAN**, **PERLU PERBAIKAN**, atau **PERLU CEK AHLI**. Selama pilot, keputusan "boleh dicor" selalu diambil tenaga ahli lewat ruang kerja. Pemilik rumah menerima laporan per kolom lewat link WhatsApp.

- **Target bangunan:** rumah tinggal 1 lantai, dinding bata/batako dengan kolom praktis beton bertulang, dibangun swadaya (termasuk BSPS/Bedah Rumah).
- **Masalah:** di gempa Padang, Palu, dan Lombok, kesalahan tulangan yang sama terus berulang (sengkang jarang, kait tidak 135°, sambungan pendek). Setelah dicor, kesalahan itu tidak terlihat lagi.
- **Titik masuk:** Juknis BSPS 2026 sudah mewajibkan foto kolom sebelum beton dicetak dengan alat ukur atau acuan pembanding di foto. Penilaiannya masih manual. CekCor mengotomatiskan pemeriksaan yang sudah diwajibkan ini.
- **Fokus tahap awal:** membuktikan dua hal. (1) Hasil ukur CekCor sedekat pengukuran meteran, dan statusnya sesuai pemeriksaan tenaga ahli. (2) Tukang bisa memakainya sendiri dengan mudah.
- **Visi lanjutan:** setelah tervalidasi dan disetujui pihak terkait, hasil pemeriksaan bisa menjadi syarat pencairan termin BSPS atau kredit BTN. Dana bertahap yang dikunci inspeksi menghasilkan 94–99% rumah sesuai standar di Pakistan, Nepal, dan Rekompak; hambatannya selalu kekurangan insinyur pengawas.
- **Batas klaim:** MEMENUHI KRITERIA hanya berarti parameter tulangan yang dicek sesuai kriteria. Itu bukan pernyataan bahwa bangunan aman secara keseluruhan (tanah, mutu beton, dinding, dan atap tidak dicek).

**Status dokumen:** draf v0.4. Parameter teknis masih usulan dan menunggu konfirmasi dosen Teknik Sipil. Angka bertanda [UNVERIFIED] belum boleh dikutip ke luar. Prototipe berjalan di cekcor-btn.vercel.app (repositori rafkiyuda/CekCor).

## Catatan revisi

### Revisi v0.4 (prototipe dibangun)

Versi ini menyamakan PRD dengan prototipe yang sudah berjalan, dan menandai dengan jujur bagian rencana v0.3 yang belum dibangun atau berubah.

| Bagian | v0.3 (rencana) | v0.4 (prototipe sekarang) | Alasan |
|---|---|---|---|
| Kanal tukang | Bot WhatsApp Business API | Link web per rumah (`/t/<token>`), dibuka dari WhatsApp, tanpa install dan tanpa akun | Bisa dibangun dan diuji tanpa biaya dan persetujuan WA Business API; tukang tetap memakai WhatsApp untuk menerima link |
| Skala ukur | Dua Kartu Ukur 10×10 cm dengan marker ArUco/QR | Satu kartu ukur dengan kotak hitam-putih 1 cm (cetak A4, unduh di situs), skala dideteksi kode; cadangan skala manual dari meteran | Paling sederhana untuk dicetak tukang; mode dua kartu masuk Tahap A |
| Menemukan titik | YOLO-seg dilatih sendiri | Gemini (Google) mengusulkan letak kartu, titik sengkang, dan ujung sambungan; tukang menggeser titik yang meleset | Belum ada data latih lapangan; AI hanya menandai, ukuran tetap dihitung kode |
| Sambungan | Klip warna di ujung besi | Tukang/AI menandai titik awal dan akhir sambungan | Klip ditunda sampai Tahap A membuktikan perlu |
| Diameter besi | Tidak dicek di MVP (ditunda ke tahap material) | Dibaca AI sebagai cek pendukung; status hanya tegas kalau AI yakin tinggi, selain itu PERLU CEK AHLI | Murah ditambahkan; tidak memengaruhi cek inti |
| Halaman tenaga ahli | Web sederhana | Ruang kerja dua peran (tim pilot, tenaga ahli): daftar rumah, antrean, keputusan, tindak lanjut, peringatan macet, tahap rumah | Dibutuhkan untuk menjalankan pilot sungguhan |
| Laporan pemilik | Pesan WA + link foto | Halaman laporan per rumah (`/laporan/<token>`), dibagikan lewat tombol WhatsApp oleh tim | Sama, tanpa WA Business API |
| Pesan suara | Text-to-speech untuk tukang | Belum dibuat | Ditunda; dicek kebutuhannya di wawancara tukang |
| Geotag, QR unik per rumah | Anti-curang dasar | Token link unik per rumah; geotag belum | Token sudah mengikat foto ke rumah; geotag menyusul |
| Log validasi meteran | Fitur MVP | Belum ada form input meteran di aplikasi; dicatat di formulir terpisah saat Tahap A | Dibuat sebelum Tahap A |

**Konsekuensi penting untuk klaim akurasi:** hasil simulasi "0,16 cm error, 0% lolos palsu" berlaku untuk **dua kartu**. Prototipe saat ini memakai **satu kartu**; pada simulasi, satu kartu dengan foto terkompres WhatsApp punya error rata-rata 1,06 cm. Sampai mode dua kartu dibangun dan diuji, presentasi harus menyebut angka 0,16 cm sebagai hasil desain dua kartu, bukan hasil prototipe sekarang.

### Revisi v0.3 (riset parameter dan toleransi)

- Kriteria diubah menjadi batas minimal/maksimal dengan sumber per baris. Contohnya "besi ≥10 mm" menyelesaikan konflik D10 vs D12.
- Toleransi konstruksi diusulkan dari ACI 117, yang dirujuk resmi SNI 6880:2016: sengkang +1,2 cm (kolom 15 cm), sambungan dan angkur −2,5 cm, jumlah besi dan kait tanpa toleransi. Pembanding dari PBI 1971: posisi sengkang ±25 mm.
- Rumus status menggabungkan toleransi konstruksi dan error ukur.
- Koreksi: Juknis BSPS 2026 ternyata sudah mewajibkan foto kolom sebelum dicor dengan alat ukur di foto.

### Revisi v0.2 (masukan dosen pembimbing)

| Masukan | Perubahan |
|---|---|
| Perjelas jenis bangunan target; konfirmasi D10/D12, jarak sengkang, sambungan ke dosen Teknik Sipil | Tabel target bangunan; semua parameter berstatus "menunggu konfirmasi" |
| Zona ±1 cm / ±3 cm hanya asumsi; uji banding dengan meteran; bedakan toleransi ukur dan toleransi konstruksi | Dua jenis toleransi dipisah; zona ragu dikalibrasi dari uji banding |
| Mulai dengan 30–50 foto bervariasi, bandingkan dengan pemeriksaan manual | Tahap A (30–50 foto) sebelum pilot ±300 foto |
| Kata AMAN bisa disalahartikan; tenaga ahli tetap konfirmasi | Status diganti; semua kolom dikonfirmasi tenaga ahli selama pilot |
| Fokus akurasi dan kemudahan tukang; kaitan ke dana menyusul | Kunci dana dipindah ke fase lanjutan |

## Latar belakang dan problem statement

**Problem statement:** pemilik rumah swadaya, pemberi dana (BSPS, BTN), dan tukang tidak punya cara murah untuk tahu apakah tulangan kolom sudah benar sebelum dicor. Setelah dicor, kesalahannya terkubur dan baru ketahuan saat gempa.

**Konteks:**

- 82% rumah di Indonesia dibangun sendiri oleh masyarakat (Kementerian PKP, 2025). Rumah non-engineered mencakup 70–90% rumah tinggal (Weber dkk., 2024).
- Kesalahannya kecil dan bisa dilihat. Rangka kolom yang benar butuh 4 batang D10, sengkang Ø8 tiap 15 cm, dan ujung sengkang ditekuk 135° (Buku Saku PKP 2025). Di lapangan, sengkang sering dipasang tiap 20–50 cm, ujungnya ditekuk 90°, dan sambungan terlalu pendek.
- Ada jendela waktu yang jelas. Selama besi belum dicor, semua kesalahan itu terlihat dan murah diperbaiki. Setelah dicor, perbaikannya berarti membongkar kolom.
- Pemeriksaan sudah diwajibkan, tetapi manual. Juknis BSPS 2026 mencairkan tahap II setelah progres 30% dengan foto, meminta minimal 1 foto dimensi kolom "sblm beton dicetak", dan form QC-nya mengecek apakah foto memakai alat ukur atau acuan pembanding. BPK menemukan foto di aplikasi tidak selalu mencerminkan kondisi rumah.
- Insinyur tidak cukup. Nepal merekrut lebih dari 3.000 engineer dan pencairan tetap tertunda 2–4,5 bulan. Rekompak butuh ±9 staf per 250 rumah. Lombok 2018 kekurangan inspektur; setahun setelah gempa baru 19,7% rumah selesai.

**Akar masalah:**

| Akar masalah | Akibat di lapangan |
|---|---|
| Tukang belajar dari kebiasaan, bukan standar | Kait 135° "sudah dilupakan" tukang dan banyak insinyur (Boen, 2009) |
| Gambar kerja tidak memuat detail tulangan | Tukang berimprovisasi (Okazaki dkk., 2008) |
| Insentif menghemat besi | Diameter diturunkan, sengkang dijarangkan |
| Pemilik rumah tidak paham teknik | Tidak bisa menilai hasil kerja tukang |
| Pengawas tidak cukup dan mahal | Inspeksi jarang, atau hanya cek progres |

**Batas masalah:** CekCor hanya memeriksa tulangan kolom praktis (dan sambungannya) sebelum dicor, pada rumah 1 lantai berdinding bata/batako yang dibangun swadaya. Tanah, mutu beton, dinding tanpa angkur, dan atap berat tidak dicek di tahap ini.

## Bukti dan data masalah

Tanda status: [V] dicek ke dokumen asli, [V-abstrak] dicek ke abstrak, [V-agen] dibaca agen riset tetapi belum dibaca ulang tim, [UNVERIFIED] belum boleh dikutip.

### Kesalahan tulangan di lapangan

| Sumber | Temuan | Status |
|---|---|---|
| Build Change, Palu 2018 | 157 rumah: sengkang tiap 20–50 cm. Tidak satu pun sepenuhnya memenuhi standar. 22,9% rusak berat/roboh, 39,5% rusak sedang, 3,8% tidak rusak | [V] |
| EEFIT–TDMRC, Sulawesi 2018 | Penampang besi kecil, rasio tulangan sangat rendah, jarak sengkang besar | [V] |
| Pribadi dkk. (ITB), Padang, 15WCEE 2012 | Rumah rekonstruksi: sengkang 200–250 mm (pedoman 150 mm), Ø8/Ø6 menggantikan Ø10/Ø8, penyaluran 40d tidak dipenuhi, hampir semua tanpa angkur dinding | [V] |
| Pribadi dkk. (ITB), 14WCEE 2008 | Tidak ada kait seismik 135° | [V] |
| Suarjana & Sengara (ITB), 14WCEE 2008 | Rumah bantuan LSM Yogya/Aceh: sengkang terlalu jarang, tanpa detail kait | [V] |
| Okazaki dkk., Aceh, 14WCEE 2008 | Detail sengkang, sambungan, angkur tidak jelas di gambar; tukang berimprovisasi | [V] |
| Ahadian & Tuhuteru 2020 | Audit 50 rumah: hanya 1 dari 50 yang angkur atau sambungannya benar | [V] |
| Fradana & Fajrin (Unram), Lombok 2018 | Rumah rusak berat: beton keropos, jarak sengkang lebar | [V-abstrak] |

### Skala dan dampak

| Sumber | Temuan | Status |
|---|---|---|
| Kementerian PKP via BCA Sekuritas, 2025 | 82% rumah dibangun langsung oleh masyarakat | Sumber sekunder |
| Weber dkk., Bull. Earthquake Eng. 2024 | Rumah non-engineered 70–90% dari rumah tinggal | [V-abstrak] |
| DPR Info Singkat 2022; BNPB | Lombok 2018: 564 jiwa, 167.961 rumah rusak berat. Cianjur 2022: ≥323 jiwa, 26.237 rumah rusak berat | [V] |
| BPS Statistik Perumahan 2026 | ±18,01 juta rumah tangga punya rumah tetapi tidak layak huni | [V-agen] |

### Pengawasan yang ada belum menyentuh mutu struktur

| Sumber | Temuan | Status |
|---|---|---|
| Juknis BSPS 2026 (SE Dirjen TKPR 01/2026) | Tahap II cair setelah progres 30%. Wajib minimal 1 foto dimensi kolom sebelum beton dicetak dengan alat ukur/acuan pembanding (Format II-46 dan form QC); dinilai manual | [V-agen] |
| BPK via Puskajian AKN DPR 2022 | 25.431 penerima (10,5%) tidak memenuhi syarat; foto "100%" tidak mencerminkan rumah layak huni | [V] |
| Kasus BSPS Sumenep, detik 2025 | 18 penyimpangan, termasuk rumah yang seharusnya berkolom dibangun tanpa kolom | [V] |
| PUPR via Medcom 2021 | 1.003 rumah subsidi diperiksa, 37 pengembang ditegur | [V] |

**Yang belum ada datanya:** tidak ada angka "berapa persen rumah roboh karena tulangan"; belum ada studi Indonesia tentang persentase kait 90° vs 135° (survei pilot bisa mengisinya); klaim 71,25% rumah Cilegon tidak sesuai pedoman masih [UNVERIFIED].

## Pengguna dan persona

Selama pilot, pengguna inti ada empat peran: tukang yang memotret, tim pilot yang mendaftarkan rumah, tenaga ahli yang memutuskan, dan pemilik rumah yang menerima laporan. TFL dan BTN baru masuk setelah sistem tervalidasi dan disetujui.

| Persona | Tahap | Siapa | Kebutuhan | Hambatan | Yang CekCor berikan | Akses di prototipe |
|---|---|---|---|---|---|---|
| Tukang / kepala tukang (contoh: Pak Darman) | Pilot | Tukang desa, 30–55 tahun, HP Android dengan WhatsApp | Tahu besi sudah benar sebelum dicor, tidak dibongkar, dipercaya pemilik | Tidak mau install app, takut disalahkan, sebagian tidak lancar membaca | Link HP, panduan foto bergambar, hasil dalam hitungan menit, catatan perbaikan yang jelas | Link tukang per rumah, tanpa akun |
| Tim pilot | Pilot | Anggota tim CekCor / pendamping lapangan | Mendaftarkan rumah, membagikan link, memantau kemajuan | Banyak rumah sekaligus | Daftar rumah, tahap per rumah, peringatan macet, tombol bagikan link | Ruang kerja, peran "Tim pilot" |
| Tenaga ahli (contoh: Ir. Rina) | Pilot | Dosen/insinyur sipil mitra | Memeriksa banyak kolom tanpa ke lokasi | Waktu terbatas | Antrean berurutan dari yang terlama, foto bertanda, angka ukur, keputusan satu klik + catatan | Ruang kerja, peran "Tenaga ahli" |
| Pemilik rumah (contoh: Bu Siti) | Pilot | Warga berpenghasilan rendah, tidak paham teknik | Yakin besi benar sebelum ditutup semen | Tidak bisa menilai besi, sungkan menegur tukang | Laporan per kolom: foto, status, catatan ahli, batas pemeriksaan | Link laporan per rumah, tanpa akun |
| Anak perantau | Hipotesis | Anak yang membiayai rumah orang tua dari kota | Mengawasi dari jauh | Tidak bisa datang | Laporan yang sama | Belum ada data, perlu survei |
| Fasilitator / TFL BSPS | Lanjutan | Tenaga Fasilitator Lapangan, pegang puluhan rumah | Verifikasi tahap 30% cepat dan bisa dipertanggungjawabkan | Tidak mungkin datang ke setiap rumah | Dashboard status per rumah | Setelah validasi dan persetujuan PKP |
| BTN (petugas kredit) | Lanjutan | Petugas kredit bangun/renovasi | Cairkan termin dengan risiko rendah | Bukan ahli teknik | Hasil pemeriksaan sebagai bagian verifikasi termin | Setelah validasi dan persetujuan BTN |

**Job to be done (pilot):**

- Tukang: "Saya mau tahu besi yang saya pasang sudah sesuai sebelum dicor, supaya tidak dibongkar dan pemilik percaya."
- Pemilik: "Saya mau tahu besi di rumah saya sudah benar sebelum ditutup semen."
- Tenaga ahli: "Saya mau memeriksa puluhan kolom dari foto, dengan angka ukur yang bisa saya cek ulang."
- Tim pilot: "Saya mau tahu rumah mana yang macet dan siapa yang harus bergerak."

**Asumsi yang harus divalidasi:**

- Tukang mau memotret tanpa insentif dana (alasan yang diuji: gratis, cepat, menghindari bongkar, bukti kerja rapi).
- Tukang punya atau bisa meminjam HP dengan WhatsApp (kepemilikan HP per individu di desa 63,41%, BPS 2025).
- Tukang mau mencetak atau menerima kartu ukur dan menempelkannya di samping besi.
- Pemilik memahami bahwa "memenuhi kriteria pemeriksaan" bukan berarti rumahnya pasti aman.

## Solusi dan USP

**USP dalam satu kalimat:** CekCor memeriksa tulangan sebelum dicor dan mengukurnya dalam cm dari foto HP biasa, sehingga satu tenaga ahli bisa memeriksa banyak rumah tanpa datang ke lokasi.

**Tiga pilar USP:**

1. **Sebelum dicor.** Pemeriksaan dilakukan di satu-satunya jendela waktu ketika kesalahan masih terlihat dan murah diperbaiki. NCREE Taiwan bekerja setelah gempa.
2. **Diukur, bukan ditebak.** Kartu ukur memberi skala piksel ke cm, jadi hasilnya angka ("sengkang 21,6 cm, maksimal 15 cm") yang bisa dicek ulang dengan meteran, bukan GO/NO-GO seperti ISAC-SIMO. AI tidak pernah menghitung cm.
3. **Siap dihubungkan ke pencairan dana (fase lanjutan).** Selama pilot tidak ada kunci dana. Setelah akurasi terbukti dan PKP/BTN setuju, hasil pemeriksaan bisa menjadi syarat termin.

### Status hasil

Ada dua lapis status: status sistem per foto (dari aturan), dan keputusan tenaga ahli per kolom (yang menentukan boleh dicor).

**Status sistem (per foto):**

| Status | Artinya | Selanjutnya |
|---|---|---|
| MEMENUHI KRITERIA PEMERIKSAAN | Semua cek yang terbaca sesuai kriteria, di luar zona ragu | Masuk antrean tenaga ahli untuk dikonfirmasi |
| PERLU PERBAIKAN | Minimal satu cek jelas tidak sesuai | Masuk antrean tenaga ahli; tukang melihat daftar perbaikan |
| PERLU CEK AHLI | Hasil ukur di zona ragu, atau AI tidak yakin | Tenaga ahli memeriksa dan memutus |
| FOTO PERLU DIULANG | Foto bukan tulangan kolom, buram/gelap, atau tanpa acuan ukur | Tukang diminta foto ulang dengan alasan dan contoh; tidak dikirim ke ahli |

Per cek ada status tambahan **TIDAK TERLIHAT DI FOTO** (mis. kait tidak terlihat), yang tidak membuat kolom lolos.

**Keputusan tenaga ahli (per kolom):** BOLEH DICOR atau PERLU PERBAIKAN (+ catatan maks. 500 huruf). Hanya keputusan ini yang membuat tukang dan pemilik melihat "boleh dicor".

Kata "AMAN" sengaja tidak dipakai di mana pun.

### Komponen solusi (prototipe v0.4)

| Komponen | Bentuk | Fungsi |
|---|---|---|
| Cek kolom publik (`/cek`) | Halaman web | Siapa pun bisa mencoba: pilih ukuran kolom, foto, tandai, lihat hasil. Ada tiga contoh siap pakai. Foto tidak disimpan |
| Link tukang (`/t/<token>`) | Halaman web per rumah | Daftar kolom dan statusnya; tukang memotret kolom yang belum atau perlu diperbaiki |
| Kartu ukur | SVG cetak A4 (`/kartu-ukur-cekcor.svg`), kotak hitam-putih 1 cm | Skala piksel ke cm |
| Penanda AI | Gemini, keluaran JSON terstruktur | Membaca jumlah besi, diameter, kait, kualitas foto; mengusulkan letak kartu, titik sengkang, dan ujung sambungan |
| Pengukur | Kode deterministik (`lib/scale.ts`) | Mendeteksi kotak 1 cm, menghitung jarak sengkang dan panjang sambungan dalam cm |
| Aturan | Kode deterministik (`lib/rules.ts`, `lib/criteria.ts`) | Status per cek dan status kolom, dengan alasan dan saran dalam bahasa tukang |
| Ruang kerja (`/ruang-kerja`) | Web dengan login peran | Daftar rumah, antrean tenaga ahli, keputusan, tindak lanjut, tahap rumah |
| Laporan pemilik (`/laporan/<token>`) | Halaman web per rumah | Ringkasan, status tiap kolom, foto, catatan ahli, batas pemeriksaan |

## Cara kerja end-to-end

Selama pilot, setiap kolom melewati alur yang sama: tukang memotret, sistem menandai dan mengukur, aturan memberi status, tenaga ahli memutuskan, pemilik menerima laporan.

### Alur per langkah

1. **Daftar rumah (tim pilot).** Di ruang kerja, tim mengisi nama pemilik, lokasi, program (mis. BSPS 2026), ukuran kolom (12, 15, atau 20 cm), jumlah kolom, dan nomor WA pemilik (opsional). Sistem membuat kode rumah (mis. R-H57HN), kolom berlabel K1…Kn, link tukang, dan link pemilik. Tim membagikan link lewat tombol WhatsApp atau salin.
2. **Siapkan kartu ukur.** Tukang mencetak atau menerima kartu ukur, lalu menempelkannya tegak di samping besi utama.
3. **Memotret (tukang).** Tukang membuka link, memilih kolom, dan memotret dari depan pada jarak 1–1,5 m, HP sejajar kolom, cukup terang, minimal 1 m tinggi kolom terlihat. Panduan bergambar empat langkah (pasang acuan, kolom utuh, tegak lurus, cukup terang) tampil sebelum kamera.
4. **Persiapan foto di HP.** Foto dikecilkan di HP ke sisi terpanjang 1.600 px dan dikirim sebagai JPEG (maks. 3 MB setelah dikecilkan; file asli maks. 25 MB).
5. **AI membaca foto.** Server mengirim foto ke Gemini (`gemini-flash-latest`, temperature 0,1, batas waktu 45 detik). Keluaran divalidasi skema (zod): kelayakan foto, jenis acuan, kotak kartu, jumlah dan diameter besi, diameter sengkang, titik sengkang (maks. 40), kait (135/90/tidak terlihat), sambungan (awal, akhir, di ujung kolom atau tidak), tingkat keyakinan, dan catatan. Hasil AI ditandatangani HMAC bersama foto supaya tidak bisa diubah di browser.
6. **Cek awal.** Kalau foto bukan tulangan kolom, tidak layak, atau tidak ada acuan ukur, sistem langsung meminta FOTO ULANG dengan alasan.
7. **Ukur (kode + tukang).** Kode mencari kotak 1 cm di area kartu dan menghitung piksel per cm. Kalau gagal, tukang bisa memberi skala manual dengan menandai dua titik pada meteran dan mengisi jaraknya. Tukang memeriksa titik sengkang dan ujung sambungan usulan AI, lalu menggeser, menambah, atau menghapus yang salah. Jarak antarsengkang berurutan dan panjang sambungan dihitung kode dalam cm.
8. **Nilai (aturan).** Aturan menilai tiap cek dan menyusun status kolom, ringkasan, dan saran.
9. **Kirim ke ahli.** Foto, hasil AI, ukuran, tanda, dan laporan disimpan sebagai satu pemeriksaan. Kolom berubah menjadi "Menunggu tenaga ahli".
10. **Keputusan tenaga ahli.** Di antrean (terlama di atas), ahli membuka foto bertanda dan angka ukur, lalu memilih BOLEH DICOR atau PERLU PERBAIKAN dengan catatan. Satu pemeriksaan hanya bisa diputuskan sekali.
11. **Perbaikan.** Kalau PERBAIKAN, tukang melihat catatan di link tukang, memperbaiki, lalu memotret ulang. Riwayat foto tersimpan.
12. **Laporan pemilik.** Pemilik membuka link laporan: ringkasan ("1 dari 4 kolom sudah dikonfirmasi boleh dicor, 1 perlu perbaikan, …"), status tiap kolom dengan foto dan catatan ahli, arti status, dan kalimat batas pemeriksaan. Tahap "Laporan ke pemilik" ditandai siap dikirim setelah semua kolom boleh dicor.
13. **Data validasi (Tahap A).** Pada sampel kolom, tim mengukur dengan meteran dan mencatatnya untuk dibandingkan dengan hasil sistem.

### Contoh pesan ke tukang (PERLU PERBAIKAN)

> K1 · Perlu perbaikan. Sengkang no. 3–4 berjarak 21,6 cm (maks. 15). Tambah 1 sengkang di antaranya, lalu foto ulang.

### Contoh laporan untuk pemilik

> Rumah Bu Siti: 10 dari 10 kolom memenuhi kriteria pemeriksaan tulangan dan sudah dikonfirmasi tenaga ahli. Pemeriksaan ini hanya untuk tulangan kolom yang terlihat di foto, bukan penilaian keamanan bangunan secara keseluruhan.

## Spesifikasi fungsional prototipe

### F1. Situs publik (`/`)

- Landing page: masalah, cara kerja empat langkah, tiga status, kriteria dan sumber, "untuk siapa" (tukang, pemilik, fasilitator BSPS, bank), FAQ.
- Gambar ilustrasi berasal dari slot `public/images/` (12 slot, daftar di `docs/PROMPT_GAMBAR.md`). Kalau file belum ada, tampil ilustrasi cadangan.

### F2. Cek kolom publik (`/cek`)

- Pilih ukuran kolom: 12×12, 15×15 (bawaan), 20×20 cm. Ukuran menentukan toleransi jarak sengkang.
- Foto dari kamera atau galeri (JPG, PNG, WebP).
- Panduan foto empat kartu bergambar dan tombol unduh kartu ukur.
- Tiga contoh tanpa foto sungguhan: kolom rapi, sengkang jarang, dekat batas.
- Hasil: status kolom, kartu per cek (angka terukur, batas, status, saran, asal angka "diukur" atau "dibaca AI"), masalah foto, catatan AI.
- Foto tidak disimpan di server untuk cek publik.
- Batas pemakaian: 12 analisis per 10 menit per IP (bisa diatur `RATE_LIMIT_PER_10_MIN`).

### F3. Link tukang (`/t/<token>`)

- Menampilkan rumah, ukuran kolom, dan daftar kolom dengan status: Belum difoto, Menunggu tenaga ahli, Boleh dicor, Perlu perbaikan.
- Kolom yang perlu perbaikan menampilkan catatan ahli dan ajakan foto ulang.
- Alur foto sama dengan `/cek`, lalu hasilnya disimpan sebagai pemeriksaan kolom tersebut.
- Token 18 byte acak; link tidak boleh dibagikan ke orang lain (diberi peringatan di halaman).

### F4. Ruang kerja (`/ruang-kerja`)

- **Login:** pilih peran (Tim pilot / Tenaga ahli), isi nama dan kata sandi peran. Sesi disimpan di cookie bertanda tangan HMAC, berlaku 7 hari.
- **Dashboard:**
  - Kotak **Perlu ditindaklanjuti** di paling atas, berbeda per peran. Tenaga ahli melihat jumlah kolom menunggu keputusannya dan yang lewat 24 jam. Tim melihat perbaikan yang belum difoto ulang lewat 72 jam dan rumah tanpa foto lewat 72 jam. Ada daftar peringatan maks. 5 butir.
  - Statistik: rumah dipantau, menunggu tenaga ahli, perlu perbaikan, kolom boleh dicor.
  - **Antrean tenaga ahli:** yang terlama di atas, dengan lencana "Menunggu X jam/hari".
  - **Daftar rumah:** tiap kartu menampilkan progres kolom dan baris peringatan kalau ada yang macet.
- **Tambah rumah** (tim): form seperti di alur langkah 1.
- **Halaman rumah:**
  - Bagian **Tahap**: empat tahap (Kolom difoto, Diputuskan tenaga ahli, Boleh dicor, Laporan ke pemilik) dengan angka x/n, plus daftar peringatan macet rumah itu.
  - Kotak per kolom dengan status, catatan ahli terakhir, dan lencana peringatan.
  - Tombol bagikan link tukang dan link pemilik.
- **Periksa** (ahli): foto dengan tanda titik dan garis ukur, kartu per cek, catatan AI, form keputusan.

**Aturan peringatan macet:**

| Jenis | Kondisi | Batas |
|---|---|---|
| Menunggu ahli | Foto sudah dikirim, belum diputuskan | 24 jam |
| Perbaikan | Ahli minta perbaikan, belum ada foto ulang | 72 jam |
| Belum foto | Rumah didaftarkan, belum ada satu pun foto | 72 jam |

### F5. Laporan pemilik (`/laporan/<token>`)

- Ringkasan satu kalimat, progres kolom, kartu tiap kolom (foto, status, catatan ahli, waktu).
- Penjelasan arti status dan kalimat batas pemeriksaan.
- Tidak butuh akun. Hanya menampilkan keputusan tenaga ahli, bukan status sistem mentah.

## Fitur dan ruang lingkup MVP

### Yang dicek

| Cek | Cara | Asal angka | Peran |
|---|---|---|---|
| Jarak sengkang | Titik sengkang (AI + koreksi tukang), jarak dihitung dari skala kartu | Diukur kode | Inti |
| Jumlah besi utama | Dibaca AI; tukang melihat hasilnya | Dibaca AI | Inti |
| Panjang sambungan | Titik awal–akhir (AI + koreksi tukang), dihitung dari skala | Diukur kode | Inti |
| Kait sengkang 135° | Dibaca AI; tenaga ahli memutus | Dibaca AI | Data latih |
| Diameter besi utama dan sengkang | Dibaca AI | Dibaca AI | Pendukung |
| Sengkang rapat di ujung | Dibaca AI | Dibaca AI | Rekomendasi, tidak mengubah status |

### Status fitur

| Fitur | Status |
|---|---|
| Cek kolom publik dengan contoh | Selesai |
| Kartu ukur cetak A4 dan deteksi skala otomatis | Selesai |
| Skala manual dari meteran | Selesai |
| AI menandai titik, tukang menggeser | Selesai |
| Aturan tiga status + foto ulang, dengan saran | Selesai |
| Link tukang per rumah | Selesai |
| Ruang kerja dua peran, antrean, keputusan | Selesai |
| Tindak lanjut, tahap rumah, peringatan macet | Selesai |
| Laporan pemilik | Selesai |
| Penyimpanan Supabase (Postgres + Storage) dengan cadangan lokal | Selesai (env Supabase di Vercel belum diisi) |
| Mode dua kartu ukur | Belum, sebelum Tahap A |
| Form input hasil meteran dan ekspor data validasi | Belum, sebelum Tahap A |
| Parameter kriteria bisa diatur tanpa ubah kode | Belum; sekarang di satu file `lib/criteria.ts` |
| Notifikasi otomatis WhatsApp (Business API) | Ditunda |
| Pesan suara untuk tukang | Ditunda |
| Geotag dan foto wajib dari kamera | Ditunda |
| Persetujuan pemilik atas penyimpanan foto | Belum, sebelum pilot |

### Ditunda

| Item | Alasan | Kapan |
|---|---|---|
| Cek denah dan material (lubang ukur, ulir/polos) | Bukan fungsi inti | Setelah pilot |
| Kolom acak dan anti-curang lanjutan | Penting ketika terhubung ke dana | Fase integrasi |
| Kunci pencairan BSPS/BTN, dashboard TFL/BTN | Perlu validasi dan persetujuan | Fase integrasi |
| Sloof/stek, angkur dinding, sambungan kolom-balok, ring balok | Butuh data latih dan aturan baru | Fase "sebelum ditutup" |
| Beton keropos, angkur atap | Akurasi riset terkini 48–69% (Kuhnke dkk., 2022) | Fase skala |
| Uji tanah, mutu beton | Bukan masalah visual / butuh uji lab | Tidak digarap |

**Yang sengaja tidak dibuat:** AI tidak dipakai untuk menghitung cm atau memutus "boleh dicor".

## Aturan teknis yang dicek

Kriteria di bawah adalah usulan dari riset pedoman Indonesia dan internasional (rincian di `CekCor_Riset_Parameter.md`). Semua angka dikumpulkan di `src/lib/criteria.ts` supaya mudah diubah setelah ACC dosen Teknik Sipil.

### Target bangunan

| Aspek | Batasan |
|---|---|
| Jenis bangunan | Rumah tinggal 1 lantai |
| Sistem struktur | Dinding bata/batako dengan kolom praktis, sloof, dan ring balok beton bertulang (confined masonry) |
| Cara membangun | Swadaya oleh tukang dan pemilik, termasuk BSPS/Bedah Rumah |
| Ukuran acuan | ±36 m², ±8–12 kolom praktis |
| Ukuran kolom yang didukung | 12×12, 15×15, 20×20 cm |
| Elemen yang dicek | Kolom praktis sebelum dicor |
| Di luar target | Rumah ≥2 lantai, rangka beton hasil desain insinyur, rumah kayu atau baja ringan penuh, bangunan non-rumah |

### Parameter

| Cek | Kriteria usulan | Toleransi konstruksi | Sumber | Status |
|---|---|---|---|---|
| Jumlah besi utama | ≥4 batang | Tidak ada | Buku Saku PKP 2025 hlm. 24; Boen 2009; UNESCO/IAEE 2014 | Menunggu dosen sipil |
| Diameter besi utama | ≥10 mm (D10 dan D12 lolos) | Tidak ada | Buku Saku; Kepmen 403/2002; Boen | Menunggu dosen sipil |
| Diameter sengkang | ≥8 mm | Tidak ada | Buku Saku; Boen; UNESCO/IAEE | Menunggu dosen sipil |
| Jarak sengkang | ≤15 cm | ACI 117: min(7,6 cm; 1 in per ft lebar kolom) → 12 cm: 1,0; 15 cm: 1,2; 20 cm: 1,6 cm | Buku Saku; Boen; Build Change; ACI 117 §2.2.5 via SNI 6880:2016 | Menunggu dosen sipil |
| Sengkang rapat di ujung | Rekomendasi 7,5–10 cm | — | EERI 2015; Narafu dkk. 2012 | Menunggu dosen sipil |
| Kait sengkang | 135°, panjang ≥6d | Tidak ada; 90° = PERBAIKAN | Buku Saku hlm. 24–25; Boen; EERI 2011 | Menunggu dosen sipil |
| Angkur ke sloof/ring balok | ≥40 cm / 40d | −2,5 cm | Buku Saku; Boen; ACI 117 §2.2.8 | Belum dari foto |
| Panjang sambungan | ≥40d (40 cm untuk D10), tidak di zona ujung kolom | −2,5 cm | Boen; UNESCO/IAEE; EERI; ACI 117 §2.2.8 | Menunggu dosen sipil |
| Selimut beton | 1,5–2,5 cm | — | Buku Saku; Boen | Tidak dicek |

### Dua jenis toleransi (jangan dicampur)

| | Toleransi konstruksi (T) | Ketidakpastian ukur sistem (U) |
|---|---|---|
| Pertanyaan | Seberapa jauh pemasangan boleh menyimpang? | Seberapa jauh hasil ukur bisa berbeda dari ukuran sebenarnya? |
| Ditentukan oleh | Standar (ACI 117 via SNI 6880:2016), di-ACC dosen sipil | Uji banding sistem vs meteran |
| Nilai sekarang | Sengkang +1,2 cm (kolom 15), sambungan −2,5 cm | Sengkang 0,42 cm, sambungan 3,2 cm (P95 simulasi dua kartu), wajib dikalibrasi ulang di Tahap A |

### Rumus status per cek

Untuk kriteria maksimal (jarak sengkang), dengan S = kriteria, T = toleransi, U = ketidakpastian, x = hasil ukur terburuk:

- B = S + T
- x + U ≤ B → MEMENUHI
- x − U > B → PERBAIKAN
- selain itu → CEK AHLI

Untuk kriteria minimal (sambungan): B = S − T; lolos kalau x − U ≥ B; perbaikan kalau x + U < B. Sambungan yang cukup panjang tetapi berada di ujung kolom tetap PERBAIKAN.

| Cek | Batas B | U sementara | MEMENUHI | CEK AHLI | PERBAIKAN |
|---|---|---|---|---|---|
| Jarak sengkang (kolom 15 cm) | 15 + 1,2 = 16,2 cm | 0,42 cm | ≤15,8 cm | 15,8–16,6 cm | >16,6 cm |
| Panjang sambungan (D10) | 40 − 2,5 = 37,5 cm | 3,2 cm | ≥40,7 cm | 34,3–40,7 cm | <34,3 cm |

**Cek yang dibaca AI:** jumlah besi tegas hanya kalau keyakinan AI tidak rendah; diameter tegas hanya kalau keyakinan tinggi; kait tegas kalau keyakinan tidak rendah. Selain itu CEK AHLI.

### Logika status kolom

1. Ada masalah foto berat (bukan kolom, tidak layak, tanpa acuan) → FOTO ULANG.
2. Ada cek PERBAIKAN → PERLU PERBAIKAN, dengan daftar yang harus dibetulkan.
3. Ada cek CEK AHLI, atau cek inti tidak terlihat → PERLU CEK AHLI.
4. Semua cek inti MEMENUHI → MEMENUHI KRITERIA PEMERIKSAAN.
5. Selama pilot, semua status tetap diputuskan tenaga ahli sebelum boleh dicor.

**Prinsip:** lebih baik PERLU CEK AHLI daripada lolos palsu.

## Arsitektur teknis

Setiap status ditentukan aturan yang bisa diaudit dan dikonfirmasi tenaga ahli, bukan oleh model AI.

### Pipeline per foto

| # | Langkah | Pelaku | Di mana |
|---|---|---|---|
| 1 | Foto dikecilkan (1.600 px), cek ukuran file | Kode | HP (browser) |
| 2 | Baca foto: kelayakan, acuan, besi, kait, titik usulan | AI (Gemini) | Server `/api/analisis` |
| 3 | Deteksi kotak 1 cm → piksel per cm | Kode | HP (browser) |
| 4 | Periksa dan geser titik | Tukang | HP (browser) |
| 5 | Hitung cm + aturan → status | Kode | HP, divalidasi ulang di server |
| 6 | Simpan pemeriksaan, keputusan ahli, laporan | Manusia + kode | Server `/api/pemeriksaan`, ruang kerja |

### Stack

| Bagian | Pilihan | Catatan |
|---|---|---|
| Web | Next.js 16 (App Router, React Server Components, cache components), TypeScript, Tailwind CSS | Satu aplikasi untuk situs, link tukang, ruang kerja, laporan |
| Hosting | Vercel | `cekcor-btn.vercel.app` |
| AI | Google Gemini API (`GEMINI_MODEL`, bawaan `gemini-flash-latest`) | Mode tiruan `CEKCOR_MOCK_AI` untuk uji tanpa kunci |
| Database dan foto | Supabase Postgres + Storage (bucket privat `foto-kolom`) | Cadangan lokal: `.data/cekcor.json` dan `.data/foto/` untuk pengembangan |
| Validasi data | zod | Semua masukan API dan keluaran AI |
| Ikon | lucide-react | |

### Model data

| Tabel | Kolom utama |
|---|---|
| rumah | id, kode, nama_pemilik, lokasi, program, ukuran_kolom, wa_pemilik, token_tukang, token_pemilik, created_at |
| kolom | id, rumah_id, label, urutan |
| pemeriksaan | id, kolom_id, rumah_id, foto_path, foto_w, foto_h, extraction (JSON AI), measurement (JSON ukur), marks (titik dan skala), report (JSON hasil aturan), status_sistem, keputusan, catatan_ahli, ahli_nama, diputuskan_at, created_at |

Keadaan kolom diambil dari pemeriksaan terbaru: tanpa pemeriksaan = Belum difoto; belum diputuskan = Menunggu tenaga ahli; lalu Boleh dicor atau Perlu perbaikan.

### API

| Endpoint | Fungsi | Perlindungan |
|---|---|---|
| POST `/api/analisis` | Kirim foto, terima hasil AI + tanda tangan | Same-origin, batas ukuran 3 MB, cek JPEG, rate limit per IP, batas durasi 60 detik |
| POST `/api/pemeriksaan` | Simpan pemeriksaan dari link tukang | Token rumah, kolom harus milik rumah, verifikasi tanda tangan HMAC foto+hasil AI, validasi skema, aturan dihitung ulang di server |
| GET `/api/foto/<id>` | Foto pemeriksaan | Sesi ruang kerja atau token rumah yang cocok |

### Keamanan dan privasi

- Tabel Supabase memakai Row Level Security tanpa policy; hanya server dengan service role key yang bisa membaca. Browser dan kunci anon tidak bisa membaca data apa pun.
- Foto disimpan di bucket privat dan hanya disajikan lewat server.
- Sesi ruang kerja: cookie httpOnly bertanda tangan HMAC (`CEKCOR_SESSION_SECRET`), kata sandi per peran (`CEKCOR_TIM_PASSWORD`, `CEKCOR_AHLI_PASSWORD`), perbandingan waktu-konstan.
- Link tukang dan pemilik memakai token acak 18 byte.
- Header keamanan: Content-Security-Policy ketat, X-Content-Type-Options nosniff, frame-ancestors none.
- Cek publik tidak menyimpan foto.
- Belum ada: persetujuan tertulis pemilik, kebijakan retensi foto, log audit akses. Wajib sebelum pilot.

### Variabel lingkungan

`GEMINI_API_KEY`, `GEMINI_MODEL`, `CEKCOR_MOCK_AI`, `SUPABASE_URL`/`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `CEKCOR_SESSION_SECRET`, `CEKCOR_TIM_PASSWORD`, `CEKCOR_AHLI_PASSWORD`, `RATE_LIMIT_PER_10_MIN`, `NEXT_PUBLIC_SITE_URL`.

### Kebutuhan non-fungsional

| Aspek | Target |
|---|---|
| Waktu foto → hasil ukur | ≤2 menit (AI dibatasi 45 detik) |
| HP | Android murah, browser bawaan, sinyal lemah (foto dikecilkan sebelum dikirim) |
| Aksesibilitas | Teks besar, kontras tinggi, label jelas, bisa dipakai satu tangan |
| Bahasa | Bahasa Indonesia sehari-hari, tanpa istilah teknis untuk tukang dan pemilik |
| Ketersediaan | Kalau AI gagal, tukang diminta mencoba lagi; tidak ada status yang ditebak |

## Hasil uji simulasi akurasi

Dengan **dua kartu ukur**, foto terkompres WhatsApp bisa mengukur jarak sengkang dengan error rata-rata 0,16 cm, dan tidak ada lolos palsu setelah zona ragu ±1 cm dipakai. Ini hasil simulasi komputer, bukan foto nyata.

**Cara uji:** model kamera pinhole (Python/numpy), 20.000 foto acak per skenario, HP miring acak hingga 30–40°, jarak 60–130 cm, noise deteksi 1–6 piksel, kartu tidak persis sebidang dengan besi (±1,5–2 cm). Skrip: `sim_kartu_ukur.py`, `sim2.py`, `sim_klip_sambungan.py`.

| Skenario | Error rata-rata 1 kartu (cm) | Salah vonis 1 kartu | Error rata-rata 2 kartu (cm) | Salah vonis 2 kartu |
|---|---|---|---|---|
| Foto asli HP (4000 px) | 0,43 | 3,2% | 0,13 | 0,9% |
| Dikompres WA (1600 px) | 1,06 | 8,4% | 0,16 | 1,2% |
| WA + deteksi jelek + miring 40° | 1,75 | 13,1% | 0,28 | 2,3% |

| Cek | Kondisi | Error rata-rata | Error P95 | Ke cek ahli | Lolos palsu | Perbaikan palsu |
|---|---|---|---|---|---|---|
| Jarak sengkang (±1 cm) | WA, 2 kartu | 0,16 | 0,42 | 16,8% | 0,00% | 0,00% |
| Jarak sengkang (±1 cm) | WA, 2 kartu, deteksi jelek, miring 40° | 0,28 | 0,76 | 16,5% | 0,00% | 0,00% |
| Sambungan dengan klip (±3 cm) | Klip terdeteksi baik, WA | 1,58 | 3,18 | 13,6% | 0,00% | 0,10% |
| Sambungan dengan klip (±3 cm) | Deteksi jelek, miring 40°, klip meleset 3 cm | 3,05 | 5,80 | 13,4% | 0,01% | 1,53% |

**Cara membaca:**

- Dua kartu adalah keputusan desain kunci (error turun 4–7 kali). Prototipe sekarang masih satu kartu; mode dua kartu adalah prioritas sebelum Tahap A.
- Error sambungan condong ke arah aman (terukur lebih pendek), jadi menjadi perbaikan palsu, bukan lolos palsu.
- Biaya zona ragu: ±13–17% kolom perlu dilihat ahli dengan asumsi sebaran merata.
- Simulasi menganggap titik sudah ditemukan dengan noise tertentu. Kemampuan AI menemukan sengkang di foto lapangan yang berantakan adalah risiko terbesar. Pembanding: Park dkk. (2025), satu foto miring di proyek nyata, error rata-rata 5,12 mm.

## Lanskap pesaing dan pembeda

Inti AI-nya tidak unik. Keunikan CekCor ada di sistemnya: ukuran cm dari kartu ukur, alur link tanpa install untuk tukang, kriteria Indonesia yang dikonfirmasi dosen sipil, konfirmasi ahli jarak jauh, dan rancangan yang siap dihubungkan ke pencairan BSPS/BTN.

| Pemain | Apa yang dilakukan | Status per Des 2026 | Beda dengan CekCor |
|---|---|---|---|
| ISAC-SIMO (Build Change + IBM) | GO/NO-GO dari foto tulangan | Mandek; mesin AI ditutup 2021 | Tidak mengukur cm, tidak terhubung ke dana |
| Concrete Evidence (IAAC Barcelona) | Satu foto kolom, marker, Eurocode | Model v4 Des 2026; kait belum punya data latih; sengkang mAP50 0,23 (mask) / 0,58 (box); AGPL | Akademik, standar Eropa, tanpa alur tukang |
| NCREE Taiwan | Foto kolom → tingkat kerusakan | Gratis | Setelah gempa |
| ACeBS InaRISK (BNPB) | Kuesioner kerentanan | Aktif | Kuesioner, bukan foto/ukur |
| e-BSPS / SIRUS (PKP) | Foto progres 0/30/100% | Aktif | Dinilai manual; calon mitra |
| SteelCheck, PIX4Dcatch | QA tulangan kontraktor | Komersial | Mahal, proyek besar |
| Pengawas manual (Rekompak, Nepal, Build Change) | Inspeksi langsung | Terbukti 94–99% | Mahal dan lambat |

**Posisi:** bukan pengganti insinyur, tetapi membuat satu ahli bisa memeriksa ratusan rumah dari jauh.

**Peluang kontribusi:** belum ada model terbuka yang terbukti membedakan kait 135° vs 90°. Dataset pilot Indonesia bisa jadi yang pertama.

## Model bisnis dan go-to-market

Tahap awal tidak menjual apa pun. Tukang dan warga tetap gratis; yang membayar adalah pihak yang mengeluarkan dana.

| Segmen | Pembayar | Titik masuk | Ukuran | Status data |
|---|---|---|---|---|
| B2G: BSPS / Bedah Rumah (prioritas 1) | Kementerian PKP / Pemda | Alat bantu TFL di gerbang tahap II (30%) | ±400 ribu unit 2026, Rp20 jt/unit | [V-agen] |
| B2B: kredit renovasi BTN (prioritas 2) | BTN | Verifikasi termin kredit | 88.183 debitur kredit program untuk renovasi; KPP BTN Rp7,4 T | [V-agen] |
| B2C: anak perantau | Keluarga | Langganan per proyek | Belum diketahui | Hipotesis |
| CSR / NGO pascabencana | Donor, NGO | Program rekonstruksi | Tergantung bencana | Preseden Build Change, Rekompak |

**Ukuran pasar (asumsi Rp200 ribu/rumah):** TAM ±Rp3,6 T (18 jt rumah tidak layak huni), SAM ±Rp97,6 M/tahun (BSPS ±400 ribu + 88 ribu debitur KPP), SOM ±Rp2 M/tahun (10.000 rumah/tahun di tahun ke-5, target internal).

**Logika harga:** total biaya per rumah ≤1% nilai bantuan (≤Rp200 ribu), termasuk kartu, server, AI, dan waktu tenaga ahli. Struktur biaya rinci belum dihitung.

**Go-to-market bertahap:**

1. Uji awal prototipe (bulan 1–2): 30–50 foto bervariasi vs meteran dan pemeriksaan manual.
2. Pilot lapangan (bulan 3–6): 10–20 rumah, ±300 kolom, semua dikonfirmasi ahli.
3. Pengajuan ke PKP dan BTN (bulan 7–9) dengan data pilot.
4. Integrasi dana dan skala hanya setelah persetujuan, mulai dari kabupaten rawan gempa.

## Metrik keberhasilan

**North star pilot:** persentase status sistem yang sama dengan keputusan tenaga ahli, dengan lolos palsu mendekati nol.

| Kategori | Metrik | Cara ukur | Target (draf) | Tahap |
|---|---|---|---|---|
| Akurasi ukur | Selisih sistem vs meteran (rata-rata, P95) | Uji banding | Sengkang ≤1 cm, sambungan ≤3 cm (P95) | A, B |
| Akurasi ukur | Jumlah besi benar | Vs hitungan manual | ≥98% | A, B |
| Akurasi status | Lolos palsu | Status sistem vs keputusan ahli (data `status_sistem` vs `keputusan`) | ≤2% | A, B |
| Akurasi status | Kesepakatan di luar zona ragu | Semua kolom | ≥95% | A, B |
| Akurasi status | Persentase PERLU CEK AHLI | Log | ≤20% | B |
| Ketahanan | Akurasi per kondisi foto | Data uji | Tidak ada kondisi dengan lolos palsu >5% | A |
| Kemudahan | Tukang memotret benar tanpa bantuan setelah rumah pertama | Log + observasi | ≥80% | B |
| Kemudahan | Rata-rata foto ulang per kolom | Log | ≤1,5 | B |
| Kemudahan | Waktu memotret satu kolom | Observasi | ≤5 menit | B |
| Kemudahan | Pemilik memahami batas pemeriksaan | Wawancara | ≥7 dari 10 | B |
| Operasional | Foto → hasil ukur | Log | ≤2 menit | B |
| Operasional | Antre → keputusan ahli | Log (`created_at` vs `diputuskan_at`) | ≤24 jam | B |
| Operasional | Item macet | Peringatan ruang kerja | Turun tiap minggu | B |
| Dampak | % kolom memenuhi kriteria saat dicor | Sampel | Naik dari baseline | Integrasi |
| Biaya | Biaya total per rumah | Server + AI + kartu + jam ahli | ≤Rp200 ribu | Integrasi |

**Guardrail:** lolos palsu tidak boleh dikorbankan. Kalau ragu, naikkan ke PERLU CEK AHLI.

## Rencana validasi

**Tahap 0: konfirmasi parameter.** Dosen Teknik Sipil mengonfirmasi target bangunan, parameter, dan toleransi. Setelah itu angka di `lib/criteria.ts` dikunci dengan catatan tanggal ACC.

**Persiapan teknis sebelum Tahap A:** mode dua kartu, form input meteran dan ekspor CSV, persetujuan pemilik, env Supabase di Vercel.

**Tahap A: uji awal prototipe (30–50 foto).** Setiap variasi muncul minimal 3–5 kali.

| Variabel | Variasi |
|---|---|
| Pencahayaan | Terik, teduh/mendung, sore/dalam ruangan dengan lampu HP |
| Sudut | Tegak lurus, miring ±20°, ±40° |
| Jarak | ±0,5 m, ±1 m, ±1,5 m |
| Kondisi tulangan | Sesuai, sengkang jarang, kait 90°, sambungan pendek, berkarat, latar ramai |
| HP dan kiriman | HP murah dan menengah; foto asli dan terkompres WA |
| Kartu | Satu kartu vs dua kartu |

**Protokol uji banding:** pasang kartu; ukur manual dengan meteran (jarak tiap sengkang as ke as, sambungan, jumlah besi, bentuk kait), dua orang terpisah kalau sempat; foto lewat link tukang; ahli memberi keputusan tanpa melihat status sistem; bandingkan angka dan status; hitung rata-rata dan P95 per parameter dan kondisi sebagai zona ragu baru.

**Keluaran Tahap A:** daftar kondisi gagal, zona ragu terkalibrasi, panduan foto revisi. Tahap B hanya dimulai kalau lolos palsu ≤2%.

**Tahap B: pilot lapangan.**

| Siapa / apa | Jumlah | Metode | Kriteria lolos |
|---|---|---|---|
| Foto lapangan | ±300 kolom, 10–20 rumah | Alur lengkap, semua kolom diputuskan ahli, sampel diukur meteran | Lolos palsu ≤2%, CEK AHLI ≤20% |
| Tukang | ±10 | Memotret sendiri + wawancara | ≥7 dari 10 memotret benar setelah dicontohkan sekali |
| Pemilik | ±10 | Wawancara + laporan | ≥7 dari 10 memahami batas pemeriksaan |
| Dosen Teknik Sipil | 1–2 | Konfirmasi parameter + tenaga ahli | Parameter dikonfirmasi |
| TFL/PKP dan BTN | 1–2 | Wawancara eksploratif | Informasi untuk fase integrasi |

### Pertanyaan untuk validator

**Tukang:** jarak sengkang biasanya berapa dan siapa yang menentukan; bentuk kait (tunjukkan 90° vs 135°); panjang sambungan; pengalaman disuruh bongkar; HP dan pemakaian WhatsApp; apakah bisa membuka link dan mencetak/menempel kartu; apa yang membuat mau atau tidak mau memakai.

**Pemilik:** kekhawatiran saat membangun; cara tahu besi sudah benar; tindakan kalau laporan bilang "kolom 3 perlu diperbaiki"; arti "memenuhi kriteria pemeriksaan".

**TFL/PKP:** cara verifikasi progres 30% sekarang, rumah per TFL, lama cair tahap II; apakah TFL cek tulangan; masalah foto e-BSPS/SIRUS; siapa yang berwenang memasukkan alat bantu ke juknis; anggaran pendampingan per rumah.

**Dosen Teknik Sipil:** D10 vs D12 dan 15 vs 20 cm untuk rumah 1 lantai zona gempa; sambungan dan penyaluran yang wajar; kelayakan toleransi ACI 117 vs PBI 1971; cek paling menentukan; kesediaan menjadi tenaga ahli pilot.

**BTN:** produk kredit yang cair bertahap dan siapa verifikatornya; apakah mutu bangunan masuk risiko kredit; syarat untuk mempertimbangkan hasil CekCor; siapa yang membayar.

## Risiko dan mitigasi

| # | Risiko | Kenapa serius | Mitigasi | Status |
|---|---|---|---|---|
| 1 | AI salah menemukan sengkang di foto lapangan | Concrete Evidence: sengkang mask mAP50 0,23 (box 0,58) | AI hanya mengusulkan titik, tukang menggeser; ahli melihat foto bertanda; kondisi sulit masuk CEK AHLI; Tahap A memetakan kegagalan | Diuji di Tahap A |
| 2 | Satu kartu kurang akurat dibanding desain | Error simulasi 1,06 cm (WA) vs 0,16 cm dua kartu | Bangun mode dua kartu sebelum Tahap A; klaim akurasi disebut sebagai desain dua kartu | Prioritas |
| 3 | Parameter dan toleransi belum final | Batas salah membuat semua status salah | Semua angka di satu file; dikunci setelah ACC | Menunggu konfirmasi |
| 4 | Status disalahartikan "bangunan aman" | Risiko tanggung jawab | Kata AMAN tidak dipakai; batas pemeriksaan di setiap laporan; ahli memutus semua kolom | Desain ada; diuji di wawancara |
| 5 | Ketergantungan pada AI pihak ketiga | Biaya, kuota, perubahan model, data foto keluar negeri | Model bisa diganti lewat env; keluaran divalidasi skema; mode tiruan; rencana model sendiri setelah data cukup | Dipantau |
| 6 | Pembanding manual juga salah | Akurasi bisa salah dinilai | Ukur dua orang; ahli memutus tanpa melihat status sistem | Masuk protokol |
| 7 | Kait 135° sulit dikenali | Belum ada model terbukti | Ahli memutus; kumpulkan data latih | Peluang kontribusi |
| 8 | Tukang tidak mau memakai tanpa insentif | Belum ada kunci pencairan | Gratis, tanpa install, menghindari bongkar, tim mendampingi | Diuji di Tahap B |
| 9 | Tidak ada HP atau sinyal | HP per individu di desa 63,41% | Satu HP per rumah cukup; foto dikecilkan sebelum dikirim | Diuji di Tahap B |
| 10 | Tenaga ahli kewalahan | Semua kolom diputuskan manual | Pilot 10–20 rumah; antrean terlama di atas; peringatan 24 jam | Dipantau |
| 11 | Link tukang atau laporan bocor | Siapa pun dengan link bisa mengirim foto atau melihat laporan | Token acak panjang; peringatan di halaman; rotasi token dan kedaluwarsa di versi berikut | Sebagian |
| 12 | Tukang curang (foto kolom lain/lama) | Penting saat terkait dana | Token per rumah; geotag, foto wajib dari kamera, kolom acak di fase integrasi | Sebagian |
| 13 | PKP/BTN tidak mau mengaitkan ke dana | Visi jangka panjang tertunda | Tidak menghambat pilot; datang dengan data akurasi | Fase lanjutan |
| 14 | Biaya per pemeriksaan terlalu mahal | Nilai BSPS Rp20 jt per rumah | Foto dikecilkan, model flash murah, ahli hanya untuk CEK AHLI setelah validasi | Belum dihitung |
| 15 | Rumah tetap rusak karena faktor lain | CekCor menutup sebagian penyebab | Jujur di pitch; roadmap "sebelum ditutup"; info risiko tanah dari InaRISK | Di roadmap |
| 16 | Privasi foto dan lokasi rumah | Data warga sensitif | RLS tanpa policy, bucket privat, akses berbasis peran; tambah persetujuan, retensi, log audit | Sebagian |

## Roadmap

| Fase | Isi | Gerbang keluar |
|---|---|---|
| 0. Prototipe (selesai) | Cek publik, link tukang, ruang kerja, laporan pemilik, tindak lanjut | Prototipe berjalan end-to-end |
| A. Uji awal (bulan 1–2) | ACC parameter, dua kartu, form meteran, 30–50 foto | Lolos palsu ≤2%, zona ragu terkalibrasi |
| B. Pilot (bulan 3–6) | 10–20 rumah, ±300 kolom, persetujuan pemilik, notifikasi WA sederhana | Lolos palsu ≤2%, CEK AHLI ≤20%, tukang ≥7/10 |
| Integrasi (bulan 7–12) | Pengajuan PKP/BTN, dashboard TFL/BTN, geotag, kolom acak, audit | Persetujuan mitra |
| Skala | Kabupaten rawan gempa, "sebelum ditutup" (sloof, angkur, ring balok), model sendiri | Biaya ≤Rp200 ribu/rumah |

Bulan dihitung dari mulai pilot. Headline pitch tetap "sebelum dicor"; kaitan ke dana disampaikan sebagai visi.

## Pertanyaan terbuka

**Untuk tahap pilot:**

- [ ] ACC dosen Teknik Sipil atas kriteria dan toleransi, termasuk sengkang rapat di ujung.
- [ ] Target bangunan sudah tepat atau perlu dipersempit?
- [ ] Siapa tenaga ahli pilot dan berapa kolom per hari sanggup diputuskan?
- [ ] Lokasi 30–50 foto Tahap A dan izin pemilik serta tukang.
- [ ] Mode dua kartu: desain kartu kedua, posisi pemasangan, dampak ke kemudahan tukang.
- [ ] Kartu ukur: dicetak tukang sendiri atau dibagikan tim? Bahan dan biaya.
- [ ] Apa yang membuat tukang mau memotret tanpa insentif dana?
- [ ] Seberapa akurat kait 135° bisa dikenali dari foto HP?
- [ ] Notifikasi ke tukang dan pemilik: cukup dibagikan manual lewat WA, atau perlu WA Business API di pilot?
- [ ] Kebijakan retensi foto dan teks persetujuan pemilik.
- [ ] Data foto dikirim ke Gemini: apakah perlu persetujuan khusus atau alternatif model?

**Untuk fase lanjutan:**

- [ ] Apakah kredit bangun/renovasi BTN cair bertahap, dan siapa verifikatornya?
- [ ] Bisakah CekCor masuk juknis BSPS sebagai alat bantu TFL?
- [ ] Berapa biaya per rumah (server, AI, kartu, jam ahli)?
- [ ] Berapa kolom sampel per rumah yang cukup?
- [ ] Apakah segmen anak perantau nyata?

## Lampiran: sumber

Status: [V] dicek ke dokumen, [V-abstrak] dicek ke abstrak, [V-halaman] dicek ke halaman web, [V-agen] dibaca agen riset.

### Standar

- Buku Saku Rumah Layak Huni 2025, Kementerian PKP, hlm. 24–25 [V]
- Kepmen Kimpraswil 403/KPTS/M/2002 [V]
- Teddy Boen, Constructing Seismic Resistant Masonry Houses in Indonesia, UNCRD 2009 [V]
- SNI 6880:2016, §1.6.2.1 merujuk ACI 117M [V]
- ACI 117-10, §2.2.5 dan §2.2.8 [V]
- EERI Seismic Design Guide for Low-Rise Confined Masonry, 2011 [V]
- EERI Construction Guide for Low-Rise Confined Masonry, 2015 [V]
- UNESCO/IAEE Guidelines for Earthquake Resistant Non-Engineered Construction [V]
- Build Change Indonesia Construction Quality Checklist [V]
- Narafu dkk., 15WCEE 2012 [V]
- Fansuri dkk. 2020 (toleransi PBI 1971) [V-sekunder]

### Mekanisme dana bertahap

- Nepal EHRP, World Bank ICR 2024 [V]; Results Brief 2020 [V-halaman]; Himalayan Times 2017 [V-halaman]
- Pakistan RHRP, World Bank: kepatuhan 99%/94% [V]
- Rekompak, World Bank/JRF 2012: 96%, ±9 staf per 250 rumah [V]
- Lines dkk., IJDRR 2022 (Lombok) [V]
- Build Change Indonesia case study 2025 (klaim Build Change)
- Build Change Filipina, UN-Habitat 2026 [V]
- Olken, JPE 2007 [V-abstrak]
- World Bank blog, telemedicine untuk konstruksi, 2020 [V-halaman]

### Kelayakan teknis

- Park, Kang & Park, CACIE 2025: 5,12 mm [V-abstrak]
- Wang dkk., ISARC 2024 [V-abstrak]; Chang dkk., Automation in Construction 2024 [V-abstrak]
- Miyamoto dkk. 2022 [V-abstrak]; Li dkk. 2021 [V-abstrak]; Wang S., Sci. Reports 2025 [V-abstrak]
- Paten US11525659B2 [V]
- Kuhnke dkk., arXiv 2022 [V-abstrak]
- VLMs are blind 2024; MeasureBench 2025 [V-abstrak]
- Concrete Evidence, Hugging Face [V]

### Pasar

- BSPS 2026, CNN Indonesia [V-agen]; Kredit Program Perumahan, Katadata [V-agen]; BTN KPP, Antara [V-agen]
- BPS Telekomunikasi 2025 via GoodStats: HP per individu di desa 63,41% [V-agen]

Kompilasi lengkap: `CekCor_Bukti_Riset.md` dan `CekCor_Riset_Parameter.md`.
