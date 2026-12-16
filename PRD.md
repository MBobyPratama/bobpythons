# PRD.md — Product Requirements Document (BoBPythons.id v1)

Dokumen ini menjabarkan spesifikasi fungsional dan alur pengguna (*user flows*) untuk website katalog pribadi **BoBPythons.id** versi 1.

## 1. Tujuan Produk (Versi 1)
Membangun website katalog pribadi berbasis mobile-first yang cepat, tepercaya, dan mudah dikelola untuk menampilkan daftar Ball Python milik **BoBPythons.id**, mempermudah calon pembeli melihat detail genetik serta kondisi ular, dan mengarahkan transaksi negosiasi langsung ke WhatsApp admin (`088213037677`).

---

## 2. Halaman & Fitur Publik

### 2.1. Navbar (Header Atas)
- **Kiri:** Menampilkan `logo-header.png` (rasio 16:9 tanpa padding) yang dapat diklik untuk kembali ke atas/beranda.
- **Kanan:** Tautan langsung ke profil Instagram `@bobpythons.id` dan tombol pintas **"Chat WA"** (`https://wa.me/6288213037677`).
- Tidak menampilkan tautan `/login` secara mencolok di navbar publik (admin mengakses langsung melalui URL `/login`).

### 2.2. Hero Section (Ringkas & Ramah)
- **Judul Utama (Fredoka):** *"Koleksi Ball Python Pilihan"* atau *"Katalog Ball Python BoBPythons.id"*.
- **Subjudul (Nunito):** Penjelasan singkat bahwa setiap ular dirawat dengan catatan makan yang jelas, silsilah genetik transparan, dan siap kirim dengan garansi aman.
- **Tombol Utama:** *"Lihat Koleksi Tersedia"* (scroll halus menuju area katalog).
- **Visual:** Maskot `mascot-hero.png` di sisi kanan (desktop) atau di atas/bawah judul secara proporsional (mobile).

### 2.3. Filter & Pencarian Katalog
- **Tab Filter Status (Wajib & Utama):**
  - **`Tersedia` (Default aktif saat halaman dibuka):** Menampilkan hanya ular dengan `status === 'available'`.
  - **`Terjual`:** Menampilkan arsip ular dengan `status === 'sold'` sebagai bukti rekam jejak (*social proof*) penjualan.
  - **`Semua`:** Menampilkan seluruh listing.
- **Filter Tambahan (Ringan):**
  - Filter **Jenis Kelamin**: `Semua`, `Male (1.0)`, `Female (0.1)`.
  - Kolom **Pencarian Cepat**: Mencari berdasarkan nama morph, gen, atau Kode ID (contoh: *"Banana"*, *"Clown"*, *"BP-2601"*).

### 2.4. Kartu Listing Ball Python (`PythonCard`)
Ditampilkan dalam grid responsif (**1 kolom** pada layar mobile kecil, **2 kolom** pada tablet/mobile lebar, **3 kolom** pada desktop). Setiap kartu memuat:
- **Foto Utama:** Rasio seragam (`4:3` atau `1:1`), menampilkan foto pertama dari galeri ular (`images[0]`). Jika berstatus `sold`, beri badge **`Terjual`** yang jelas namun tetap menampilkan foto dengan rapi.
- **Badge Status & Sex:**
  - Badge status (`Tersedia` / `Terjual`).
  - Badge jenis kelamin: `Male (1.0)` atau `Female (0.1)` (atau `Unsexed`).
- **Identitas Ular:**
  - Kode ID kecil (misal `BP-2601`).
  - **Nama Morph** (Font Fredoka, tebal).
  - *Pill tags* pemisah antara **Gen Visual** (aksen `#FFD147`) dan **Het / Pos Het** (aksen lembut `#F7C5B3/50`).
- **Ringkasan Spesifikasi Singkat:**
  - DOB (misal `Mar 2026`) • Bobot (`185g`) • Pakan (`Rat PK`).
- **Tampilan Harga (Sesuai Pengaturan Admin):**
  - Jika `show_price === true` dan `price_idr` terisi: tampilkan harga dalam format Rupiah (contoh: `Rp 2.500.000`).
  - Jika `show_price === false`: tampilkan teks **`Tanya Harga / Nego via WA`**.
- **Aksi Kartu:**
  - Klik pada foto/judul membuka **Detail Ular** (`PythonDetailModal` atau halaman detail).
  - Tombol CTA utama berwarna `#F6922E`: **"Tanya / Nego via WA"** (khusus ular berstatus `available`). Untuk ular berstatus `sold`, tombol berubah menjadi non-aktif (`Sudah Terjual`) atau tombol *"Tanya Project Serupa via WA"*.

### 2.5. Modal / Halaman Detail Ular (`PythonDetailModal`)
Saat pengunjung mengklik salah satu ular, tampilkan informasi lengkap:
- **Galeri Foto Interaktif:** Menampilkan semua foto yang diunggah (1–4 foto) dengan thumbnail untuk berpindah foto.
- **Spesifikasi Lengkap:**
  - Kode ID (`code_id`)
  - Nama Morph (`morph_name`)
  - Daftar Gen Visual (`visual_genes`) & Gen Het (`het_genes`)
  - Jenis Kelamin (`sex`)
  - Tanggal Menetas / DOB (`dob`)
  - Bobot Terkini (`weight_grams` dalam gram)
  - Kebiasaan Makan (`feeding_habit`, contoh: *Rat Pre-killed, makan lancar tiap 7 hari*)
  - Silsilah Indukan / Pairing (`pairing_info`, jika diisi admin)
  - Catatan Tambahan (`notes`, jika diisi admin)
- **Tombol WhatsApp Besar:** Membuka tautan `https://wa.me/6288213037677?text=...` dengan format pesan otomatis:
  > `Halo BoBPythons.id, saya tertarik dengan Ball Python [Kode ID] - [Nama Morph] ([Male/Female]). Boleh info harga dan ketersediaannya?`

### 2.6. Empty States & Halaman 404
- **Stok Tersedia Kosong / Semua Terjual:** Menampilkan ilustrasi `mascot-soldout.png` dengan pesan ramah: *"Semua koleksi saat ini sedang istirahat (Sold Out). Pantau terus Instagram @bobpythons.id untuk update clutch berikutnya!"*
- **Hasil Pencarian / Filter Tidak Ditemukan:** Menampilkan ilustrasi `mascot-404.png` dengan tombol *"Reset Filter"*.
- **Halaman 404 (`not-found.tsx`):** Menampilkan ilustrasi `mascot-404.png` dan tombol kembali ke beranda katalog.

### 2.7. Seksi Pengiriman & Garansi + Footer
- **Seksi Pengiriman & Garansi D.O.A:** Menggunakan ilustrasi `mascot-shipping.png` di dalam kotak berlatar lembut (`#FFF9F5`). Menjelaskan poin singkat:
  - Pengiriman seluruh pulau Jawa & kota terjangkau kargo hewan/ekspedisi khusus.
  - Packing aman menggunakan *deli cup* / boks berventilasi sesuai ukuran ular.
  - Garansi *Death on Arrival (D.O.A)* 100% dengan syarat video *unboxing* tanpa jeda/potongan sejak paket dibuka.
- **Floating / Footer CTA:** Maskot `mascot-peeking.png` mengintip tepat di atas garis batas *Footer* (atau di atas tombol konsultasi WA).
- **Footer:** Menampilkan nama brand **BoBPythons.id**, tautan Instagram `@bobpythons.id`, email `bobpythons.id@gmail.com`, dan WhatsApp `088213037677`.

---

## 3. Halaman & Fitur Admin (`/login` & `/admin`)

### 3.1. Halaman Login (`/login`)
- Form sederhana berpusat di tengah layar berisi:
  - Input **Email**
  - Input **Password**
  - Tombol **"Masuk ke Dashboard"**
- Menampilkan pesan error yang jelas jika email/password salah.
- Jika sesi login sudah aktif dan admin membuka `/login`, langsung arahkan (*redirect*) ke `/admin`.
- Tidak ada tombol daftar akun baru (*sign up*).

### 3.2. Dashboard Admin (`/admin`)
Dilindungi oleh autentikasi server-side. Hanya dapat diakses oleh user yang sudah login.

#### A. Header Dashboard & Ringkasan Singkat
- Menampilkan logo kecil **BoBPythons.id**, tombol **"Lihat Website Publik"** (buka tab baru), dan tombol **"Logout"**.
- 3 Kartu Statistik Ringkas: **Total Koleksi**, **Tersedia (`Available`)**, dan **Terjual (`Sold`)**.

#### B. Daftar Listing & Aksi Cepat (Mobile-Friendly)
- Menampilkan daftar seluruh ular (urutan terbaru di atas) dengan filter `Semua` / `Tersedia` / `Terjual`.
- Setiap baris/kartu admin menyediakan aksi cepat:
  - **Toggle Status (`Tersedia` $\leftrightarrow$ `Terjual`):** 1 klik langsung memperbarui status tanpa perlu masuk ke form edit.
  - **Toggle Tampilkan Harga (`On` / `Off`):** 1 klik untuk menampilkan atau menyembunyikan harga di katalog publik.
  - **Tombol Edit:** Membuka form edit dengan data terisi.
  - **Tombol Hapus:** Memunculkan konfirmasi sebelum menghapus data ular beserta foto terkait di Supabase Storage.

#### C. Form Tambah & Edit Listing Ball Python
Dibagi menjadi dua bagian agar cepat diisi dari HP maupun laptop:

1. **Informasi Utama (Wajib):**
   - **Kode ID (`code_id`):** Teks pendek (contoh: `BP-2601`).
   - **Nama Morph (`morph_name`):** Teks (contoh: `Banana Enchi Het Clown`).
   - **Jenis Kelamin (`sex`):** Pilihan radio/select (`Male (1.0)`, `Female (0.1)`, `Unsexed`).
   - **DOB / Tanggal Menetas (`dob`):** Teks atau pemilih bulan-tahun (contoh: `Maret 2026`).
   - **Bobot Terkini (`weight_grams`):** Angka dalam satuan gram (contoh: `185`).
   - **Kebiasaan Makan (`feeding_habit`):** Teks (contoh: `Rat Pre-killed (Lancar)`).
   - **Status (`status`):** Pilihan `Tersedia` (`available`) atau `Terjual` (`sold`).
   - **Upload Foto (`images`):** Unggah 1 hingga 4 foto (JPG/PNG/WebP, maks 5MB/foto) langsung ke Supabase Storage dengan pratinjau (*preview*) dan opsi hapus/atur foto utama.

2. **Detail Genetik & Harga (Opsional):**
   - **Gen Visual (`visual_genes`):** Input tag/teks dipisahkan koma (contoh: `Banana, Enchi`).
   - **Gen Het / Pos Het (`het_genes`):** Input tag/teks dipisahkan koma (contoh: `100% Het Clown`).
   - **Silsilah / Pairing (`pairing_info`):** Teks opsional (contoh: `Banana Enchi x Pastel Clown`).
   - **Catatan Tambahan (`notes`):** Textarea singkat (contoh: `Karakter jinak, shedding mulus`).
   - **Harga Rupiah (`price_idr`):** Input angka opsional (contoh: `2500000`).
   - **Saklar Tampilkan Harga (`show_price`):** Toggle `On / Off` (Default: `Off` agar calon pembeli menghubungi WhatsApp untuk negosiasi).