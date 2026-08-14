"use client";

import React, { useState } from "react";
import { ExportFormat, ExportPeriod } from "@/types";

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteExport: (period: ExportPeriod, format: ExportFormat) => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  onExecuteExport,
}) => {
  const [period, setPeriod] = useState<ExportPeriod>("bulan");
  const [format, setFormat] = useState<ExportFormat>("excel");

  if (!isOpen) return null;

  return (
    <div
      id="export-modal"
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 border-[3px] border-black dark:border-white shadow-neo-lg dark:shadow-neo-dark transform transition-transform duration-200">
        <div className="flex items-center justify-between mb-5 bg-neo-yellow p-3 rounded-2xl border-2 border-black gap-2">
          <h3 className="text-base sm:text-lg font-black font-display text-black">
            Unduh Laporan Keuangan
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black text-white hover:bg-neo-pink hover:text-black flex items-center justify-center border-2 border-black font-black shrink-0"
          >
            <i className="ph-bold ph-x text-lg"></i>
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase text-black dark:text-white mb-1.5">
              Pilih Rentang Waktu
            </label>
            <select
              id="export-period"
              value={period}
              onChange={(e) => setPeriod(e.target.value as ExportPeriod)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white"
            >
              <option value="hari">Harian (Hari Ini)</option>
              <option value="minggu">Mingguan (Minggu Ini)</option>
              <option value="bulan">Bulanan (Bulan Ini)</option>
              <option value="semua">Semua Transaksi</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-black uppercase text-black dark:text-white mb-1.5">
              Format Laporan
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setFormat("excel")}
                id="export-fmt-excel"
                className={`py-3 px-3 rounded-xl border-2 border-black font-black text-xs flex items-center justify-center gap-2 neo-btn ${
                  format === "excel" ? "bg-neo-lime text-black" : "bg-white text-black"
                }`}
              >
                <i className="ph-bold ph-file-xls text-xl"></i> Excel (.xlsx)
              </button>
              <button
                type="button"
                onClick={() => setFormat("pdf")}
                id="export-fmt-pdf"
                className={`py-3 px-3 rounded-xl border-2 border-black font-black text-xs flex items-center justify-center gap-2 neo-btn ${
                  format === "pdf" ? "bg-neo-pink text-black" : "bg-white text-black"
                }`}
              >
                <i className="ph-bold ph-file-pdf text-xl"></i> PDF (.pdf)
              </button>
            </div>
          </div>

          <button
            onClick={() => {
              onExecuteExport(period, format);
              onClose();
            }}
            className="w-full py-3.5 rounded-xl bg-neo-pink text-black font-black text-xs neo-btn mt-2 flex items-center justify-center gap-2"
          >
            <i className="ph-bold ph-download-simple text-xl"></i> Unduh Sekarang
          </button>
        </div>
      </div>
    </div>
  );
};
