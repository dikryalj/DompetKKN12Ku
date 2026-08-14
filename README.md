# DompetKKN12Ku - Next.js + Supabase Migration (Neobrutalism Edition)

Aplikasi Manajemen Keuangan Neobrutalisme Tim KKN 12 yang dimigrasikan dari file statis tunggal (`dompetkkn12ku.html`) menjadi aplikasi **Next.js 15 (App Router, TypeScript)** siap produksi dengan database **Supabase (Postgres)** dan dukungan penuh deploy gratis di **Vercel**.

---

## 🚀 Fitur Utama & Pembaruan Terkini

- **Presisi Tampilan Neobrutalism (100% Identik)**: Border tebal 2.5px/3px, shadow neo `4px 4px 0px #000`, palette warna khas (`#FFE600`, `#FF66C4`, `#B0FF00`, `#70EEFF`, `#FF6B35`, `#D8B4FE`), typography Space Grotesk & Inter, serta ikon Phosphor.
- **Grafik Arus Kas Dinamis (Real-Data)**: Grafik Arus Kas (Pemasukan vs Pengeluaran) dihitung secara dinamis langsung dari transaksi aktual di database Supabase untuk rentang harian, mingguan, dan bulanan.
- **Download Laporan dengan Filter Tanggal Lengkap**:
  - **Preset Instan**: Ekspor harian, mingguan, bulanan, dan **Bulan Lalu**.
  - **Rentang Tanggal Kustom (Custom Range)**: Pilih tanggal mulai & selesai secara bebas.
  - **Live Preview**: Menampilkan ringkasan total pemasukan, pengeluaran, saldo bersih, serta daftar 10 transaksi teratas sebelum file diunduh.
  - **Format Ekspor**: PDF (.pdf) dengan tata letak ringkasan yang rapi & Excel (.xlsx) dengan penamaan file otomatis yang rapi (`DompetKKN12Ku_YYYY-MM-DD_YYYY-MM-DD`).
- **CRUD Kategori Transaksi Kustom**:
  - Pengguna dapat menambah, mengubah, dan menghapus kategori transaksi.
  - Terintegrasi dengan **Icon Picker (40+ ikon Phosphor)** dan **Color Picker**.
  - Dropdown kategori pada form transaksi dan anggaran diupdate secara dinamis dari database.
- **Dark Mode**: Persistensi preferensi tema di `localStorage`.

---

## 🛠️ Langkah Setup Local

### 1. Inisialisasi Project & Install Dependencies
```bash
npm install
```

### 2. Jalankan SQL Migrations di Supabase
1. Buat project baru di [supabase.com](https://supabase.com) (Free Tier).
2. Jalankan skrip DDL berikut di **SQL Editor** Supabase Anda secara berurutan:
   - Jalankan seluruh isi file [supabase/schema.sql](supabase/schema.sql) (Tabel transaksi & anggaran).
   - Jalankan seluruh isi file [supabase/schema_categories.sql](supabase/schema_categories.sql) (Tabel kategori baru).
3. Dapatkan **Project URL** dan **Anon Public Key** dari menu **Settings -> API**.

### 3. Konfigurasi Environment Variables
Buat file bernama `.env.local` di root direktori project dan isi dengan kredensial API Supabase Anda:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key
```
*(Catatan: File `.env.local` otomatis diabaikan oleh Git agar kredensial Anda aman dan tidak terunggah ke repositori publik).*

### 4. Jalankan Server Pengembang Local
```bash
npm run dev
```
Buka browser di `http://localhost:3000`.

---

## 📦 Deploy Gratis ke Vercel

1. Push seluruh source code proyek ini ke repositori GitHub Anda (lihat panduan Git di bawah).
2. Buka [Vercel](https://vercel.com) -> **Add New Project** -> Import repositori GitHub Anda.
3. Tambahkan **Environment Variables** berikut di pengaturan Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
4. Klik **Deploy**. Aplikasi Next.js full-stack Anda akan aktif secara publik dalam hitungan detik secara 100% gratis!
