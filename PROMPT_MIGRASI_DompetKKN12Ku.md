# PROMPT MIGRASI: DompetKKN12Ku → Next.js + Supabase (Deploy Gratis di Vercel)

> Salin seluruh isi file ini dan tempelkan ke AI coding assistant (Claude Code, Cursor, dsb.) bersama file `dompetkkn12ku.html` sebagai lampiran/konteks. Prompt ini ditulis agar bisa langsung dieksekusi.

---

## 1. PERAN & TUJUAN

Anda adalah senior full-stack engineer. Tugas Anda: **migrasikan aplikasi web "DompetKKN12Ku"** dari satu file HTML/CSS/JS statis (Tailwind via CDN + vanilla JS, data tersimpan hanya di variabel JavaScript in-memory yang hilang setiap refresh) menjadi aplikasi **Next.js (App Router) yang production-ready**, dengan **Supabase (Postgres) sebagai database**, dan siap **di-deploy gratis di Vercel**.

**ATURAN PALING PENTING: DILARANG MENGUBAH UI/UX.**
Tampilan akhir harus identik piksel-demi-piksel dengan file HTML asli: layout, warna neobrutalism (`#FFE600`, `#FF66C4`, `#B0FF00`, `#70EEFF`, `#FF6B35`, `#D8B4FE`), border tebal `2.5px`/`3px` hitam, shadow "neo" (`4px 4px 0px #000`), font Space Grotesk + Inter, ikon Phosphor, animasi tombol, mode gelap/terang, struktur tab (Beranda/Transaksi/Laporan & Ekspor/Anggaran), semua modal, toast, dan chart. Jangan mengganti library visual (Chart.js, Phosphor Icons) dengan alternatif lain kecuali strategi di bagian 5 mengharuskan. Jangan redesign, jangan "merapikan", jangan mengganti copy/teks Bahasa Indonesia yang sudah ada.

---

## 2. RINGKASAN APLIKASI SAAT INI (hasil analisis file sumber)

- **File tunggal**: `dompetkkn12ku.html` — HTML + Tailwind CDN (dikonfigurasi lewat `tailwind.config` inline) + CSS custom di `<style>` + JS vanilla di `<script>` akhir body.
- **Library eksternal via CDN**: Google Fonts (Space Grotesk, Inter), Tailwind CDN, Chart.js, SheetJS/xlsx, jsPDF + jspdf-autotable, Phosphor Icons Web.
- **Tidak ada backend, tidak ada localStorage** — data (`transactions`, `budgets`) hanya array JS yang di-hardcode dan hilang saat reload.
- **Struktur data transaksi**:
  ```ts
  { id: number, title: string, category: string, type: 'income' | 'expense',
    amount: number, date: string, icon: string, note: string }
  ```
- **Struktur data anggaran**:
  ```ts
  { category: string, limit: number }
  ```
- **Fitur utama**:
  1. Dashboard: saldo total, grafik arus kas (harian/mingguan/bulanan via Chart.js), grafik kategori, rasio tabungan, feed transaksi terbaru.
  2. Tab Transaksi: tabel penuh (`responsive-table`, jadi card di layar kecil), pencarian, sort, filter tipe, tambah/edit/hapus transaksi via modal.
  3. Tab Laporan & Ekspor: ringkasan total, ekspor ke Excel (.xlsx via SheetJS) dan PDF (via jsPDF + autotable), dengan pilihan periode (hari/minggu/bulan/semua).
  4. Tab Anggaran: kartu anggaran per kategori, progress terhadap limit, tambah/ubah/hapus anggaran via modal.
  5. Dark mode toggle (class `dark` di `<html>`, saat ini TIDAK persist).
  6. Modal konfirmasi hapus, toast notification, floating action button mobile.
  7. Semua interaksi saat ini pakai `onclick="..."` inline yang memanggil fungsi global.

---

## 3. STACK TARGET (100% GRATIS)

- **Framework**: Next.js 14+ (App Router, TypeScript).
- **Styling**: Tailwind CSS (versi ter-install via `npm`, bukan CDN) — pindahkan `tailwind.config` inline (colors `neo.*`, `boxShadow neo-*`, `fontFamily`) ke `tailwind.config.ts`.
- **Database**: Supabase (Postgres) — free tier.
- **Client library**: `@supabase/supabase-js` (dan `@supabase/ssr` jika perlu auth/server component).
- **Chart**: `react-chartjs-2` + `chart.js` (via npm, perilaku sama seperti versi CDN).
- **Export**: `xlsx` (SheetJS) dan `jspdf` + `jspdf-autotable` via npm.
- **Ikon**: tetap gunakan Phosphor — pakai `@phosphor-icons/react` ATAU tetap load script `@phosphor-icons/web` via `<Script>` Next.js jika ingin markup `<i class="ph-bold ph-...">` tidak perlu diubah sama sekali (opsi ini paling aman untuk "tanpa mengubah UI/UX").
- **Font**: gunakan `next/font/google` untuk Space Grotesk & Inter (hasil visual identik, lebih cepat daripada `<link>` CDN).
- **Hosting**: Vercel (Hobby/free plan) — deploy langsung dari GitHub repo.
- **Autentikasi (opsional tapi direkomendasikan)**: Supabase Auth (email/password atau magic link) supaya data per-KKN/per-user terpisah. Jika aplikasi ini hanya dipakai 1 tim tanpa login, boleh dilewati — buat catatan trade-off di akhir (semua orang yang punya link bisa CRUD data yang sama).

---

## 4. LANGKAH MIGRASI (kerjakan berurutan)

### Langkah A — Setup Project
1. Buat project baru: `npx create-next-app@latest dompetkkn12ku --typescript --tailwind --app --eslint`.
2. Install dependency tambahan:
   ```
   npm install @supabase/supabase-js @supabase/ssr chart.js react-chartjs-2 xlsx jspdf jspdf-autotable
   ```
3. Pindahkan konfigurasi `tailwind.config` dari file HTML (colors `neo.bg/darkbg/yellow/pink/lime/cyan/orange/purple/cream/cardDark`, `boxShadow neo-sm/neo/neo-lg/neo-dark`, `fontFamily sans/display`) ke `tailwind.config.ts`, termasuk `darkMode: 'class'`.
4. Pindahkan semua CSS custom di `<style>` (kelas `.neo-card`, `.neo-btn`, `.neo-input`, `.money-fluid`, `.truncate-2`, `.responsive-table`, scrollbar, `focus-visible`, media query `prefers-reduced-motion`, dsb.) ke `app/globals.css` tanpa diubah.

### Langkah B — Struktur Supabase
1. Buat project baru di [supabase.com](https://supabase.com) (free tier).
2. Jalankan SQL berikut di SQL Editor Supabase (sesuaikan nama tabel bila perlu, tapi field harus mencakup semua yang dipakai UI):

   ```sql
   create table transactions (
     id bigint generated always as identity primary key,
     title text not null,
     category text not null,
     type text not null check (type in ('income', 'expense')),
     amount numeric not null,
     transaction_date timestamptz not null default now(),
     icon text,
     note text default '',
     created_at timestamptz not null default now()
   );

   create table budgets (
     id bigint generated always as identity primary key,
     category text not null unique,
     "limit" numeric not null,
     created_at timestamptz not null default now()
   );

   -- Aktifkan RLS
   alter table transactions enable row level security;
   alter table budgets enable row level security;

   -- Jika TANPA auth (satu tim, akses lewat anon key saja):
   create policy "allow all - transactions" on transactions
     for all using (true) with check (true);
   create policy "allow all - budgets" on budgets
     for all using (true) with check (true);

   -- Jika PAKAI auth (opsional, ganti policy di atas dengan ini + tambah kolom user_id uuid references auth.users):
   -- create policy "user can manage own transactions" on transactions
   --   for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
   ```
3. Isi data awal (seed) dengan 7 transaksi contoh dan 4 anggaran contoh yang sama persis dengan yang di-hardcode di file HTML (lihat bagian 2), supaya tampilan pertama kali dibuka identik dengan versi lama.
4. Ambil `Project URL` dan `anon public key` dari Supabase Settings → API.

### Langkah C — Environment Variables
Buat `.env.local`:
```
NEXT_PUBLIC_SUPABASE_URL=isi_dari_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=isi_dari_supabase
```
Buat `lib/supabase/client.ts` (browser client) dan, jika pakai server component/actions, `lib/supabase/server.ts`.

### Langkah D — Konversi Markup HTML → Komponen React (TANPA UBAH UI/UX)
1. Pecah `dompetkkn12ku.html` menjadi komponen React, **salin className apa adanya** (semua kelas Tailwind + kelas custom `neo-card`, `neo-btn`, dst tetap dipakai persis):
   - `components/Header.tsx` (logo, nav tab, tombol dark mode, tombol export, tombol transaksi baru)
   - `components/DashboardView.tsx` (grid tile: chart arus kas, grafik kategori, ringkasan saldo, rasio tabungan, feed transaksi)
   - `components/TransactionsView.tsx` (tabel/list responsif, search, sort, filter)
   - `components/ReportsView.tsx` (ringkasan + tombol buka modal ekspor)
   - `components/BudgetView.tsx` (kartu anggaran + progress bar)
   - `components/modals/TransactionModal.tsx`, `BudgetModal.tsx`, `ExportModal.tsx`, `ConfirmModal.tsx`
   - `components/ToastNotification.tsx`
   - `components/MobileFAB.tsx`
2. Ganti semua `onclick="fungsiGlobal()"` dengan React event handler (`onClick={...}`) yang memanggil fungsi setara di dalam komponen/hook — **perilaku dan hasil visual harus sama**, hanya cara pemanggilannya yang berubah dari global function ke React state/handler.
3. Ganti manipulasi DOM langsung (`document.getElementById(...).classList...`) dengan React state (`useState`) untuk: tab aktif, modal terbuka/tertutup, dark mode, filter, search query, sort, format ekspor, timeframe chart. Tetap pertahankan class Tailwind yang sama persis saat toggle state (mis. class aktif nav tab `bg-neo-yellow text-black border-2 border-black shadow-neo-sm`).
4. Ganti `<script src="https://cdn.tailwindcss.com">` dsb dengan `import` npm biasa. Untuk Phosphor Icons, paling aman pakai `<Script src="https://unpkg.com/@phosphor-icons/web" strategy="beforeInteractive" />` dari `next/script` supaya markup `<i class="ph-bold ph-...">` tidak perlu diganti satu per satu.

### Langkah E — Data Layer (ganti array in-memory dengan Supabase)
1. Buat custom hooks: `useTransactions()` dan `useBudgets()` yang:
   - Fetch data awal dari Supabase saat mount (`select * order by transaction_date desc`).
   - Expose fungsi `addTransaction`, `updateTransaction`, `deleteTransaction`, `addOrUpdateBudget`, `deleteBudget` yang memanggil `supabase.from(...).insert/update/delete(...)` lalu refresh state lokal (optimistic update boleh, tapi harus tetap memicu re-render yang sama seperti `renderTransactions()`/`renderBudgets()` di versi lama).
2. Semua fungsi kalkulasi murni (total pemasukan/pengeluaran, rata-rata, rasio tabungan, data untuk Chart.js per timeframe) **pindahkan logic-nya apa adanya** dari `<script>` lama ke `lib/calculations.ts`, cukup ubah sintaks agar TypeScript-friendly — jangan ubah rumus/angka.
3. Fitur ekspor Excel/PDF: pindahkan fungsi `downloadExcel`/`downloadPDF` apa adanya (ganti import `XLSX`/`jsPDF` dari CDN ke `import * as XLSX from 'xlsx'` dan `import jsPDF from 'jspdf'` + `import 'jspdf-autotable'`), sumber data dari state Supabase, bukan array hardcode.
4. Dark mode: tetap toggle class `dark` di elemen root (bisa pakai `<html>` via `useEffect`), dan **tambahkan persistensi** dengan menyimpan preferensi ke `localStorage` (peningkatan kecil yang tidak mengubah tampilan, hanya membuatnya diingat antar sesi — sebutkan ini sebagai catatan opsional, boleh dilewati jika ingin 100% identik dengan perilaku lama).

### Langkah F — Validasi UI/UX
Setelah migrasi, jalankan `npm run dev` dan bandingkan manual dengan file HTML asli (buka berdampingan) untuk memastikan identik pada:
- Layout desktop, tablet, mobile (breakpoint yang sama: `sm`, `md`, `lg`).
- Warna, border, shadow neobrutalism di light & dark mode.
- Semua 4 tab, semua modal, toast, FAB mobile.
- Grafik (bentuk, warna, dataset per timeframe: hari/minggu/bulan).
- Ekspor Excel & PDF menghasilkan file dengan format kolom yang sama.
- Tidak ada horizontal scroll/overflow yang tidak diinginkan.

### Langkah G — Deploy ke Vercel (gratis)
1. Push project ke GitHub.
2. Buka [vercel.com](https://vercel.com) → New Project → import repo GitHub.
3. Set Environment Variables di Vercel (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) sama seperti `.env.local`.
4. Deploy — Vercel Hobby plan gratis untuk project ini (Next.js full-stack, tanpa server tambahan karena database di Supabase).
5. Supabase free tier: cukup untuk project skala KKN (500MB database, cukup untuk ribuan transaksi).

---

## 5. STRUKTUR FOLDER YANG DIHARAPKAN

```
dompetkkn12ku/
├── app/
│   ├── layout.tsx
│   ├── page.tsx              # merender <DashboardShell /> berisi semua tab
│   └── globals.css           # semua CSS custom dari <style> asli
├── components/
│   ├── Header.tsx
│   ├── MobileFAB.tsx
│   ├── ToastNotification.tsx
│   ├── views/
│   │   ├── DashboardView.tsx
│   │   ├── TransactionsView.tsx
│   │   ├── ReportsView.tsx
│   │   └── BudgetView.tsx
│   └── modals/
│       ├── TransactionModal.tsx
│       ├── BudgetModal.tsx
│       ├── ExportModal.tsx
│       └── ConfirmModal.tsx
├── hooks/
│   ├── useTransactions.ts
│   ├── useBudgets.ts
│   └── useDarkMode.ts
├── lib/
│   ├── supabase/
│   │   ├── client.ts
│   │   └── server.ts
│   ├── calculations.ts       # semua fungsi hitung total/rata-rata/rasio dari script lama
│   ├── export.ts             # downloadExcel/downloadPDF
│   └── constants.ts          # categoryIcons, categoryColors, categoryOptionsByType
├── tailwind.config.ts
├── .env.local
└── package.json
```

---

## 6. YANG TIDAK BOLEH DILAKUKAN

- Jangan ganti font, palet warna, ukuran border/shadow neobrutalism.
- Jangan ubah teks Bahasa Indonesia yang sudah ada di UI (label tombol, judul, placeholder).
- Jangan hapus fitur ekspor Excel/PDF atau ubah kolom laporannya.
- Jangan ubah urutan tab atau nama tab (Beranda, Transaksi, Laporan & Ekspor, Anggaran).
- Jangan tambahkan branding/watermark baru yang tidak ada di versi asli.

---

## 7. OUTPUT YANG DIHARAPKAN DARI ANDA (AI yang mengerjakan)

1. Seluruh kode project Next.js siap jalan (`npm install && npm run dev`).
2. File SQL schema Supabase (bagian 4B) sebagai `supabase/schema.sql`.
3. `README.md` singkat berisi langkah setup Supabase + deploy Vercel dari nol.
4. Konfirmasi tertulis bagian mana saja dari UI/UX yang 100% identik, dan bagian mana (jika ada) yang terpaksa sedikit berbeda karena keterbatasan teknis migrasi CDN→npm, beserta alasannya.
