"use client";

import React from "react";
import { ActiveTab } from "@/types";

interface HeaderProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  toggleDarkMode: () => void;
  openExportModal: () => void;
  openTransactionModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  toggleDarkMode,
  openExportModal,
  openTransactionModal,
}) => {
  return (
    <header className="max-w-7xl mx-auto mb-6 bg-white dark:bg-neo-cardDark border-[3px] border-black dark:border-white p-3 sm:p-4 shadow-neo dark:shadow-neo-dark rounded-2xl">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-3 sm:gap-4">
        
        <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-start">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-neo-yellow border-2 border-black flex items-center justify-center shadow-neo-sm shrink-0">
              <i className="ph-bold ph-wallet text-xl sm:text-2xl text-black"></i>
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-black font-display tracking-tight text-black dark:text-white flex items-center gap-2 flex-wrap">
                DompetKKN12Ku <span className="text-[10px] sm:text-xs px-2 py-0.5 rounded-md bg-neo-pink text-black border-2 border-black font-extrabold uppercase shadow-neo-sm">UNIVET</span>
              </h1>
              <p className="text-[11px] sm:text-xs font-bold text-slate-700 dark:text-slate-300 truncate">Sistem Keuangan Neobrutalisme KKN 12</p>
            </div>
          </div>

          <button onClick={toggleDarkMode} className="lg:hidden p-2.5 rounded-xl bg-neo-cyan border-2 border-black text-black neo-btn shrink-0" title="Ubah Tema">
            <i className="ph-bold ph-moon dark:hidden text-lg"></i>
            <i className="ph-bold ph-sun hidden dark:block text-lg"></i>
          </button>
        </div>

        <nav className="flex items-center justify-start sm:justify-center gap-2 bg-neo-cream dark:bg-slate-900 p-2 rounded-xl border-2 border-black dark:border-white w-full lg:w-auto overflow-x-auto">
          <button
            onClick={() => setActiveTab('dashboard')}
            id="nav-dashboard"
            className={`nav-btn shrink-0 px-3 sm:px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-neo-yellow text-black border-2 border-black shadow-neo-sm'
                : 'text-black dark:text-white hover:bg-neo-yellow/40'
            }`}
          >
            <i className="ph-bold ph-squares-four text-base"></i>
            <span>Beranda</span>
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            id="nav-transactions"
            className={`nav-btn shrink-0 px-3 sm:px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'transactions'
                ? 'bg-neo-yellow text-black border-2 border-black shadow-neo-sm'
                : 'text-black dark:text-white hover:bg-neo-cyan/40'
            }`}
          >
            <i className="ph-bold ph-receipt text-base"></i>
            <span>Transaksi</span>
          </button>
          <button
            onClick={() => setActiveTab('reports')}
            id="nav-reports"
            className={`nav-btn shrink-0 px-3 sm:px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'reports'
                ? 'bg-neo-yellow text-black border-2 border-black shadow-neo-sm'
                : 'text-black dark:text-white hover:bg-neo-pink/40'
            }`}
          >
            <i className="ph-bold ph-chart-line-up text-base"></i>
            <span>Laporan & Ekspor</span>
          </button>
          <button
            onClick={() => setActiveTab('budget')}
            id="nav-budget"
            className={`nav-btn shrink-0 px-3 sm:px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'budget'
                ? 'bg-neo-yellow text-black border-2 border-black shadow-neo-sm'
                : 'text-black dark:text-white hover:bg-neo-lime/40'
            }`}
          >
            <i className="ph-bold ph-target text-base"></i>
            <span>Anggaran</span>
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            id="nav-categories"
            className={`nav-btn shrink-0 px-3 sm:px-4 py-2 rounded-lg text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'categories'
                ? 'bg-neo-yellow text-black border-2 border-black shadow-neo-sm'
                : 'text-black dark:text-white hover:bg-neo-purple/40'
            }`}
          >
            <i className="ph-bold ph-tag text-base"></i>
            <span>Kategori</span>
          </button>
        </nav>

        <div className="hidden lg:flex items-center gap-3">
          <button onClick={toggleDarkMode} className="p-2.5 rounded-xl bg-neo-cyan border-2 border-black text-black neo-btn" title="Ubah Tema">
            <i className="ph-bold ph-moon dark:hidden text-xl"></i>
            <i className="ph-bold ph-sun hidden dark:block text-xl text-black"></i>
          </button>

          <button onClick={openExportModal} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neo-lime text-black border-2 border-black neo-btn text-xs font-black">
            <i className="ph-bold ph-download-simple text-base"></i>
            <span>Unduh Laporan</span>
          </button>

          <button onClick={openTransactionModal} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neo-pink text-black border-2 border-black neo-btn text-xs font-black">
            <i className="ph-bold ph-plus text-base"></i>
            <span>Transaksi Baru</span>
          </button>
        </div>
      </div>
    </header>
  );
};
