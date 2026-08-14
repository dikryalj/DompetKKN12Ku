# 💳 DompetKKN12Ku - Next.js 15 & Supabase (Neobrutalism Edition)

Aplikasi Web Manajemen Keuangan Tim KKN 12 yang dirancang dengan estetika modern **Neobrutalism UI**. Proyek ini merupakan hasil migrasi dan peningkatan total dari single HTML statis menjadi aplikasi full-stack berbasis **Next.js 15 (App Router)**, **TypeScript**, **Chart.js**, dan database real-time **Supabase (Postgres)**.

Aplikasi ini siap digunakan dan dapat dideploy ke **Vercel** dengan sangat mudah.

---

## 🚀 Fitur Utama

### 1. Desain Estetika Neobrutalism UI
*   Visual premium dengan ciri khas border hitam tebal (`border-[3px] border-black`), sudut kartu tegas, bayangan tegas (`shadow-neo`), warna kontras tinggi (Lime, Pink, Yellow, Cyan, Purple), serta layout yang responsif di perangkat mobile maupun desktop.
*   **Mode Gelap (Dark Mode)** yang responsif dan langsung menyesuaikan preferensi sistem pengguna atau tombol toggle manual dengan penyimpanan preferensi otomatis ke `localStorage`.

### 2. Grafik Arus Kas Dinamis (Real-Data)
*   **Grafik Arus Kas (Chart.js Bar)**: Membandingkan total Pemasukan vs Pengeluaran secara real-time dari data database.
    *   **Filter Hari**: Akumulasi per 3 jam untuk melihat pola pengeluaran/pemasukan hari ini.
    *   **Filter Minggu**: Grafik harian dalam seminggu berjalan (Senin - Minggu).
    *   **Filter Bulan**: Akumulasi bulanan sepanjang tahun ini.
*   **Breakdown Kategori (Doughnut Chart)**: Diagram lingkaran interaktif untuk memantau porsi kategori pengeluaran terbesar.
*   **Indikator Rasio Tabungan**: Mengukur kesehatan finansial secara dinamis (status `Aman`, `Waspada`, `Kritis` beserta saran taktis).

### 3. Download Laporan Keuangan Dinamis dengan Filter Tanggal
*   **Preset Cepat**: Filter instan untuk "Hari Ini", "Minggu Ini", "Bulan Ini", dan **"Bulan Lalu"**.
*   **Rentang Kustom (Custom Range)**: Pilih tanggal mulai dan tanggal selesai secara bebas.
*   **Live Preview**: Sebelum mengunduh file, pengguna dapat melihat ringkasan total transaksi, pemasukan, pengeluaran, saldo bersih, serta daftar 10 transaksi teratas yang masuk dalam filter.
*   **Ekspor Multi-Format**:
    *   **Excel (.xlsx)**: File rapi dengan detail kolom Tanggal, Deskripsi, Kategori, Tipe (Masuk/Keluar), Jumlah (Rp), dan Catatan.
    *   **PDF (.pdf)**: Dokumen formal dengan header neobrutalism, kartu ringkasan keuangan, dan tabel detail transaksi yang rapi.
    *   **Penamaan File Otomatis**: Nama file terstruktur berdasarkan rentang tanggal ekspor, contoh: `DompetKKN12Ku_2026-07-01_2026-07-31.pdf`.

### 4. Manajemen CRUD Kategori Kustom (Dinamis)
*   Pengguna dapat menambah, mengubah nama/ikon/warna, atau menghapus kategori transaksi.
*   **Phosphor Icon Picker Grid (40+ Ikon)** dan **Color Picker** bawaan.
*   Dropdown pilihan kategori pada modul transaksi baru dan modul anggaran otomatis ter-update mengikuti data kategori di database.
*   Dilengkapi proteksi validasi jika kategori yang ingin dihapus masih digunakan oleh transaksi aktif.

### 5. Manajemen Anggaran Bulanan (Budgeting)
*   Atur limit anggaran bulanan per kategori.
*   Indikator visual progress bar dinamis yang berubah warna sesuai penggunaan (`Aman` <80%, `Waspada` 80-100%, `Melebihi` >100%) untuk mencegah pemborosan dana KKN.

---

## 🛠️ Panduan Instalasi & Setup Lokal

Jika Anda menyalin, melakukan fork, atau mengkloning proyek ini, ikuti langkah-langkah di bawah ini untuk menjalankannya di komputer Anda.

### Prasyarat (Prerequisites)
Pastikan Anda sudah menginstal:
*   [Node.js](https://nodejs.org) (Versi 18 atau lebih baru direkomendasikan)
*   NPM (Bawaan Node.js) atau Yarn / PNPM

---

### Langkah 1: Kloning Repositori
```bash
git clone https://github.com/dikryalj/DompetKKN12Ku.git
cd DompetKKN12Ku
```

### Langkah 2: Instal Dependencies
```bash
npm install
```

### Langkah 3: Setup Database di Supabase (Postgres)
Aplikasi ini menggunakan database Supabase Postgres. Anda perlu membuat tabel dengan struktur yang sesuai:
1.  Daftar atau masuk ke akun [Supabase](https://supabase.com).
2.  Buat proyek baru (**New Project**).
3.  Setelah proyek siap, masuk ke menu **SQL Editor** di panel kiri dashboard Supabase Anda.
4.  Klik **New Query**, salin dan jalankan seluruh instruksi SQL dari file berikut secara berurutan:
    *   **Pertama**: Jalankan isi file [`supabase/schema.sql`](supabase/schema.sql) (Membuat tabel `transactions` & `budgets`).
    *   **Kedua**: Jalankan isi file [`supabase/schema_categories.sql`](supabase/schema_categories.sql) (Membuat tabel `categories` & inisialisasi data kategori default).
5.  Setelah selesai dijalankan, struktur tabel Anda sudah siap.

### Langkah 4: Konfigurasi Environment Variables
1.  Di root folder proyek, buat berkas baru bernama `.env.local`.
2.  Buka dashboard Supabase Anda, masuk ke **Project Settings** -> **API**.
3.  Salin kredensial Anda dan masukkan ke dalam `.env.local` seperti berikut:

```env
# Supabase API Credentials
NEXT_PUBLIC_SUPABASE_URL=https://your-project-reference-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key-here
```
*(Catatan: File `.env.local` secara default masuk ke `.gitignore` sehingga kunci rahasia Anda tidak akan pernah terunggah ke repositori GitHub publik).*

### Langkah 5: Jalankan Server Lokal
```bash
npm run dev
```
Buka browser Anda dan akses halaman pengembang di:
👉 **[http://localhost:3000](http://localhost:3000)**

---

## 📦 Panduan Deploy ke Vercel (Produksi)

Aplikasi Next.js ini sudah dioptimalkan untuk di-deploy ke **Vercel** secara gratis dan instan:

1.  Buat akun di [Vercel](https://vercel.com) jika belum memiliki.
2.  Pilih **Add New** -> **Project**.
3.  Hubungkan akun GitHub Anda dan impor repositori **`DompetKKN12Ku`**.
4.  Pada bagian **Environment Variables** sebelum klik deploy, tambahkan variabel berikut:
    *   Key: `NEXT_PUBLIC_SUPABASE_URL` | Value: (Salin URL Supabase Anda)
    *   Key: `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Value: (Salin Anon Key Supabase Anda)
5.  Klik tombol **Deploy**.
6.  Selesai! Aplikasi Anda kini dapat diakses secara publik lewat tautan subdomain `.vercel.app` yang diberikan oleh Vercel.

---

## 📁 Struktur Folder Proyek

```text
├── app/                  # Route & Page Next.js (App Router)
│   ├── globals.css       # Style global & Neobrutalism styling system
│   ├── layout.tsx        # Layout utama aplikasi
│   └── page.tsx          # Halaman beranda & orkestrator state tab
├── components/           # Komponen UI modular
│   ├── Header.tsx        # Navigasi atas neobrutalism
│   ├── MobileFAB.tsx     # Tombol melayang cepat untuk tambah transaksi di mobile
│   ├── ToastNotification.tsx # Banner notifikasi pop-up
│   ├── views/            # Tampilan halaman per tab (Dashboard, Transaksi, Laporan, Anggaran, Kategori)
│   └── modals/           # Modal dialog pop-up (Tambah/Ubah Transaksi, Kategori, Anggaran, Ekspor)
├── hooks/                # Custom React hooks untuk CRUD database Supabase & local state fallback
├── lib/                  # Fungsi kalkulasi, utilitas, export, & konfigurasi Supabase
├── supabase/             # SQL Migrations schema database
├── types/                # TypeScript interfaces & custom types
├── .gitignore            # Berkas pengecualian unggah file sensitif (.env)
├── README.md             # Dokumentasi utama proyek
└── package.json          # Dependensi proyek
```

---

## 🤝 Kontribusi
Jika Anda ingin mengembangkan atau memperbarui fitur pada aplikasi ini:
1.  Fork repositori ini.
2.  Buat branch fitur baru (`git checkout -b feature/FiturBaru`).
3.  Lakukan commit perubahan Anda (`git commit -m 'Menambahkan FiturBaru'`).
4.  Push ke branch tersebut (`git push origin feature/FiturBaru`).
5.  Buat **Pull Request** di GitHub.
