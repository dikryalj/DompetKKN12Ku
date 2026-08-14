"use client";

import React, { useState, useCallback } from "react";
import { DateRange, ExportPreset, Transaction } from "@/types";
import {
  calculateTotals,
  filterTransactionsByDateRange,
  formatIDR,
  getPresetDateRange,
  toLocalDateStr,
} from "@/lib/calculations";
import { downloadExcel, downloadPDF } from "@/lib/export";

interface ReportsViewProps {
  transactions: Transaction[];
  fetchTransactionsByRange: (start: string, end: string) => Promise<Transaction[]>;
  onExportSuccess: (msg: string) => void;
}

const PRESETS: { key: ExportPreset; label: string; icon: string }[] = [
  { key: "hari_ini",   label: "Hari Ini",    icon: "ph-sun" },
  { key: "minggu_ini", label: "Minggu Ini",  icon: "ph-calendar-blank" },
  { key: "bulan_ini",  label: "Bulan Ini",   icon: "ph-calendar-check" },
  { key: "bulan_lalu", label: "Bulan Lalu",  icon: "ph-arrow-counter-clockwise" },
  { key: "kustom",     label: "Kustom",      icon: "ph-sliders" },
];

const PRESET_COLORS: Record<ExportPreset, string> = {
  hari_ini:   "bg-neo-cyan",
  minggu_ini: "bg-neo-yellow",
  bulan_ini:  "bg-neo-lime",
  bulan_lalu: "bg-neo-purple",
  kustom:     "bg-neo-pink",
};

export const ReportsView: React.FC<ReportsViewProps> = ({
  transactions,
  fetchTransactionsByRange,
  onExportSuccess,
}) => {
  const today = toLocalDateStr(new Date());

  const [activePreset, setActivePreset]       = useState<ExportPreset>("bulan_ini");
  const [dateRange, setDateRange]             = useState<DateRange>(() => getPresetDateRange("bulan_ini"));
  const [customStart, setCustomStart]         = useState<string>(today);
  const [customEnd, setCustomEnd]             = useState<string>(today);
  const [previewData, setPreviewData]         = useState<Transaction[] | null>(null);
  const [loadingPreview, setLoadingPreview]   = useState(false);
  const [exporting, setExporting]             = useState<"excel" | "pdf" | null>(null);

  // Stats for full dataset
  const { totalIncome: allIncome, totalExpense: allExpense, netBalance: allBalance } =
    calculateTotals(transactions);

  // Stats for previewed range
  const rangeStats = previewData ? calculateTotals(previewData) : null;

  // ──────────────────────────────────────────────
  const handlePresetClick = useCallback((preset: ExportPreset) => {
    setActivePreset(preset);
    if (preset !== "kustom") {
      const range = getPresetDateRange(preset);
      setDateRange(range);
      setPreviewData(null); // reset preview until user clicks "Terapkan"
    }
  }, []);

  const handleApply = useCallback(async () => {
    let range: DateRange;
    if (activePreset === "kustom") {
      if (!customStart || !customEnd || customStart > customEnd) {
        onExportSuccess("Tanggal tidak valid! Pastikan tanggal mulai ≤ tanggal selesai.");
        return;
      }
      range = {
        startDate: customStart,
        endDate: customEnd,
        label: `Kustom (${new Date(customStart).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} – ${new Date(customEnd).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })})`,
      };
      setDateRange(range);
    } else {
      range = getPresetDateRange(activePreset);
      setDateRange(range);
    }

    setLoadingPreview(true);
    try {
      const data = await fetchTransactionsByRange(range.startDate, range.endDate);
      setPreviewData(data);
    } finally {
      setLoadingPreview(false);
    }
  }, [activePreset, customStart, customEnd, fetchTransactionsByRange, onExportSuccess]);

  const handleExcel = useCallback(async () => {
    const data = previewData ?? filterTransactionsByDateRange(transactions, dateRange.startDate, dateRange.endDate);
    setExporting("excel");
    try {
      const ok = await downloadExcel(data, dateRange);
      onExportSuccess(ok ? `✅ Laporan Excel "${dateRange.label}" berhasil diunduh!` : "Tidak ada transaksi di periode ini.");
    } finally {
      setExporting(null);
    }
  }, [previewData, transactions, dateRange, onExportSuccess]);

  const handlePDF = useCallback(async () => {
    const data = previewData ?? filterTransactionsByDateRange(transactions, dateRange.startDate, dateRange.endDate);
    setExporting("pdf");
    try {
      const ok = await downloadPDF(data, dateRange);
      onExportSuccess(ok ? `✅ Laporan PDF "${dateRange.label}" berhasil diunduh!` : "Tidak ada transaksi di periode ini.");
    } finally {
      setExporting(null);
    }
  }, [previewData, transactions, dateRange, onExportSuccess]);

  // ──────────────────────────────────────────────
  return (
    <div id="view-reports" className="tab-content max-w-7xl mx-auto space-y-6">

      {/* ── SECTION 1: FILTER PRESET ── */}
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl border-[3px] border-black dark:border-white p-4 sm:p-6 shadow-neo dark:shadow-neo-dark">
        <div className="flex flex-col gap-1 mb-5">
          <h2 className="text-xl sm:text-2xl font-black font-display text-black dark:text-white flex items-center gap-2">
            <i className="ph-bold ph-download-simple text-2xl text-black dark:text-neo-yellow"></i>
            Pusat Laporan &amp; Ekspor
          </h2>
          <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
            Pilih periode laporan lalu unduh dalam format Excel atau PDF
          </p>
        </div>

        {/* Preset buttons */}
        <div className="flex flex-wrap gap-2 mb-5">
          {PRESETS.map(({ key, label, icon }) => {
            const isActive = activePreset === key;
            return (
              <button
                key={key}
                id={`preset-${key}`}
                onClick={() => handlePresetClick(key)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 border-black text-xs font-black transition-all
                  ${isActive
                    ? `${PRESET_COLORS[key]} text-black shadow-neo-sm scale-[1.03]`
                    : "bg-white dark:bg-slate-800 text-black dark:text-white hover:shadow-neo-sm hover:scale-[1.02]"
                  }`}
              >
                <i className={`ph-bold ${icon} text-base`}></i>
                {label}
              </button>
            );
          })}
        </div>

        {/* Custom date inputs */}
        <div
          className={`grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5 transition-all duration-300 ${
            activePreset === "kustom" ? "opacity-100" : "opacity-50 pointer-events-none"
          }`}
        >
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase text-black dark:text-white tracking-wider">
              Tanggal Mulai
            </label>
            <input
              type="date"
              id="custom-start-date"
              value={customStart}
              max={customEnd}
              onChange={(e) => setCustomStart(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border-2 border-black dark:border-white bg-neo-cream dark:bg-slate-800 text-black dark:text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-neo-yellow"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[10px] font-black uppercase text-black dark:text-white tracking-wider">
              Tanggal Selesai
            </label>
            <input
              type="date"
              id="custom-end-date"
              value={customEnd}
              min={customStart}
              max={today}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border-2 border-black dark:border-white bg-neo-cream dark:bg-slate-800 text-black dark:text-white font-bold text-sm focus:outline-none focus:ring-2 focus:ring-neo-yellow"
            />
          </div>
          <div className="flex flex-col justify-end">
            <div className="text-[10px] font-black uppercase text-transparent tracking-wider select-none">
              &nbsp;
            </div>
            <button
              onClick={handleApply}
              disabled={loadingPreview}
              className="w-full py-2 rounded-xl border-2 border-black bg-neo-yellow text-black font-black text-sm shadow-neo-sm hover:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loadingPreview
                ? <><i className="ph-bold ph-spinner-gap animate-spin text-base"></i> Memuat...</>
                : <><i className="ph-bold ph-funnel text-base"></i> Terapkan</>
              }
            </button>
          </div>
        </div>

        {/* Active period info bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-neo-cream dark:bg-slate-800 border-2 border-black dark:border-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black dark:bg-neo-yellow text-white dark:text-black border-2 border-black flex items-center justify-center shrink-0">
              <i className="ph-bold ph-calendar-range text-xl"></i>
            </div>
            <div>
              <p className="text-[10px] font-black uppercase text-slate-600 dark:text-slate-300">
                Periode Aktif
              </p>
              <p className="font-black text-sm text-black dark:text-white">{dateRange.label}</p>
              {activePreset !== "kustom" && (
                <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">
                  {dateRange.startDate} → {dateRange.endDate}
                </p>
              )}
            </div>
          </div>

          {/* Apply button for non-custom presets */}
          {activePreset !== "kustom" && (
            <button
              id="btn-apply-preset"
              onClick={handleApply}
              disabled={loadingPreview}
              className="shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl bg-black text-white dark:bg-neo-yellow dark:text-black border-2 border-black font-black text-xs shadow-neo-sm hover:shadow-none transition-all disabled:opacity-60"
            >
              {loadingPreview
                ? <><i className="ph-bold ph-spinner-gap animate-spin"></i> Memuat...</>
                : <><i className="ph-bold ph-magnifying-glass"></i> Lihat Data</>
              }
            </button>
          )}
        </div>
      </div>

      {/* ── SECTION 2: PREVIEW & DOWNLOAD ── */}
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl border-[3px] border-black dark:border-white p-4 sm:p-6 shadow-neo dark:shadow-neo-dark">
        <h3 className="text-base font-black font-display text-black dark:text-white mb-4 flex items-center gap-2">
          <i className="ph-bold ph-chart-bar text-xl text-black dark:text-neo-yellow"></i>
          Preview &amp; Unduh
          {previewData !== null && (
            <span className="ml-auto text-xs font-black bg-neo-lime text-black px-3 py-1 rounded-full border-2 border-black">
              {previewData.length} transaksi
            </span>
          )}
        </h3>

        {previewData === null ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="w-16 h-16 rounded-2xl bg-neo-cream dark:bg-slate-800 border-2 border-black flex items-center justify-center mb-3">
              <i className="ph-bold ph-funnel text-3xl text-black dark:text-white"></i>
            </div>
            <p className="font-black text-sm text-black dark:text-white mb-1">
              Belum ada data difilter
            </p>
            <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
              Pilih periode di atas lalu klik <strong>"Lihat Data"</strong> untuk preview
            </p>
          </div>
        ) : (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
              <div className="p-3 bg-neo-lime rounded-xl border-2 border-black shadow-neo-sm min-w-0">
                <p className="text-[10px] font-black uppercase text-black">Total Transaksi</p>
                <p className="text-xl font-black font-display text-black">{previewData.length}</p>
              </div>
              <div className="p-3 bg-neo-cyan rounded-xl border-2 border-black shadow-neo-sm min-w-0">
                <p className="text-[10px] font-black uppercase text-black">Pemasukan</p>
                <p className="text-sm font-black font-display text-black truncate">
                  {formatIDR(rangeStats!.totalIncome)}
                </p>
              </div>
              <div className="p-3 bg-neo-pink rounded-xl border-2 border-black shadow-neo-sm min-w-0">
                <p className="text-[10px] font-black uppercase text-black">Pengeluaran</p>
                <p className="text-sm font-black font-display text-black truncate">
                  {formatIDR(rangeStats!.totalExpense)}
                </p>
              </div>
              <div className="p-3 bg-neo-yellow rounded-xl border-2 border-black shadow-neo-sm min-w-0">
                <p className="text-[10px] font-black uppercase text-black">Saldo Bersih</p>
                <p className="text-sm font-black font-display text-black truncate">
                  {formatIDR(rangeStats!.netBalance)}
                </p>
              </div>
            </div>

            {/* Transaction list preview (top 5) */}
            {previewData.length > 0 ? (
              <div className="space-y-2 mb-5 max-h-52 overflow-y-auto pr-1">
                {previewData.slice(0, 10).map((trx, idx) => (
                  <div
                    key={`${trx.id}-${idx}`}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-neo-cream dark:bg-slate-800 border-2 border-black dark:border-white"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`w-8 h-8 rounded-lg border border-black flex items-center justify-center shrink-0 ${
                        trx.type === "income" ? "bg-neo-lime" : "bg-neo-pink"
                      }`}>
                        <i className={`ph-bold ${trx.icon} text-sm text-black`}></i>
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-black text-black dark:text-white truncate">{trx.title}</p>
                        <p className="text-[10px] font-bold text-slate-500 dark:text-slate-400">{trx.date} · {trx.category}</p>
                      </div>
                    </div>
                    <p className={`text-xs font-black shrink-0 ${
                      trx.type === "income" ? "text-emerald-700 dark:text-neo-lime" : "text-red-600 dark:text-neo-pink"
                    }`}>
                      {trx.type === "income" ? "+" : "-"}{formatIDR(trx.amount)}
                    </p>
                  </div>
                ))}
                {previewData.length > 10 && (
                  <p className="text-center text-[10px] font-bold text-slate-500 dark:text-slate-400 py-1">
                    ... dan {previewData.length - 10} transaksi lainnya (tampil semua di file ekspor)
                  </p>
                )}
              </div>
            ) : (
              <div className="py-8 text-center bg-neo-cream dark:bg-slate-800 rounded-2xl border-2 border-black mb-5">
                <i className="ph-bold ph-file-x text-3xl text-slate-400 dark:text-slate-500 mb-2 block"></i>
                <p className="font-black text-sm text-black dark:text-white">Tidak ada transaksi</p>
                <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                  Tidak ada data di periode "{dateRange.label}"
                </p>
              </div>
            )}

            {/* Download buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t-2 border-black dark:border-white">
              <button
                id="btn-download-excel"
                onClick={handleExcel}
                disabled={exporting !== null || previewData.length === 0}
                className="flex-1 py-3 px-4 rounded-2xl bg-neo-lime text-black border-2 border-black font-black text-sm shadow-neo-sm hover:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {exporting === "excel"
                  ? <><i className="ph-bold ph-spinner-gap animate-spin text-lg"></i> Mengunduh...</>
                  : <><i className="ph-bold ph-file-xls text-xl"></i> Unduh Excel (.xlsx)</>
                }
              </button>
              <button
                id="btn-download-pdf"
                onClick={handlePDF}
                disabled={exporting !== null || previewData.length === 0}
                className="flex-1 py-3 px-4 rounded-2xl bg-neo-pink text-black border-2 border-black font-black text-sm shadow-neo-sm hover:shadow-none transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {exporting === "pdf"
                  ? <><i className="ph-bold ph-spinner-gap animate-spin text-lg"></i> Mengunduh...</>
                  : <><i className="ph-bold ph-file-pdf text-xl"></i> Unduh PDF (.pdf)</>
                }
              </button>
            </div>
          </>
        )}
      </div>

      {/* ── SECTION 3: RINGKASAN DATASET KESELURUHAN ── */}
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl border-[3px] border-black dark:border-white p-4 sm:p-6 shadow-neo dark:shadow-neo-dark">
        <h3 className="text-base font-black font-display text-black dark:text-white mb-4 flex items-center gap-2">
          <i className="ph-bold ph-info text-neo-pink text-xl"></i>
          Ringkasan Semua Data
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3 bg-neo-lime rounded-xl border-2 border-black shadow-neo-sm min-w-0">
            <p className="text-[10px] font-black uppercase text-black">Total Transaksi</p>
            <p className="text-lg font-black font-display text-black">{transactions.length}</p>
          </div>
          <div className="p-3 bg-neo-cyan rounded-xl border-2 border-black shadow-neo-sm min-w-0">
            <p className="text-[10px] font-black uppercase text-black">Total Pemasukan</p>
            <p className="text-sm font-black font-display text-black truncate">{formatIDR(allIncome)}</p>
          </div>
          <div className="p-3 bg-neo-pink rounded-xl border-2 border-black shadow-neo-sm min-w-0">
            <p className="text-[10px] font-black uppercase text-black">Total Pengeluaran</p>
            <p className="text-sm font-black font-display text-black truncate">{formatIDR(allExpense)}</p>
          </div>
          <div className="p-3 bg-neo-yellow rounded-xl border-2 border-black shadow-neo-sm min-w-0">
            <p className="text-[10px] font-black uppercase text-black">Saldo Bersih</p>
            <p className="text-sm font-black font-display text-black truncate">{formatIDR(allBalance)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
