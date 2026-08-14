"use client";

import React, { useState } from "react";
import { Category, Transaction } from "@/types";
import { formatIDR } from "@/lib/calculations";

interface CategoriesViewProps {
  categories: Category[];
  transactions: Transaction[];
  loading: boolean;
  onAdd: () => void;
  onEdit: (cat: Category) => void;
  onDelete: (cat: Category) => void;
}

const TYPE_CONFIG = {
  expense: { label: 'Pengeluaran',  bg: 'bg-neo-pink',   icon: 'ph-arrow-up-right' },
  income:  { label: 'Pemasukan',    bg: 'bg-neo-lime',   icon: 'ph-arrow-down-left' },
  both:    { label: 'Keduanya',     bg: 'bg-neo-cyan',   icon: 'ph-arrows-left-right' },
};

type FilterType = 'all' | 'expense' | 'income' | 'both';

export const CategoriesView: React.FC<CategoriesViewProps> = ({
  categories,
  transactions,
  loading,
  onAdd,
  onEdit,
  onDelete,
}) => {
  const [filter, setFilter] = useState<FilterType>('all');
  const [search, setSearch] = useState('');

  // Compute usage stats per category
  const getStats = (catName: string) => {
    const matched = transactions.filter(t => t.category.toLowerCase() === catName.toLowerCase());
    const income  = matched.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
    const expense = matched.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);
    return { count: matched.length, income, expense };
  };

  const filtered = categories.filter(c => {
    const matchType   = filter === 'all' || c.type === filter;
    const matchSearch = c.name.toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  const totalCategories = categories.length;
  const expenseCount    = categories.filter(c => c.type === 'expense' || c.type === 'both').length;
  const incomeCount     = categories.filter(c => c.type === 'income'  || c.type === 'both').length;

  return (
    <div id="view-categories" className="tab-content max-w-7xl mx-auto space-y-6">

      {/* ── HEADER CARD ── */}
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl border-[3px] border-black dark:border-white p-4 sm:p-6 shadow-neo dark:shadow-neo-dark">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-black font-display text-black dark:text-white flex items-center gap-2">
              <i className="ph-bold ph-tag text-2xl text-black dark:text-neo-yellow"></i>
              Manajemen Kategori
            </h2>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
              Kelola kategori transaksi kustom untuk pengeluaran dan pemasukan
            </p>
          </div>
          <button
            id="btn-add-category"
            onClick={onAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-neo-yellow text-black border-2 border-black neo-btn text-xs font-black shrink-0 shadow-neo-sm"
          >
            <i className="ph-bold ph-plus text-base"></i>
            Tambah Kategori
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 bg-neo-lime rounded-xl border-2 border-black shadow-neo-sm text-center min-w-0">
            <p className="text-[10px] font-black uppercase text-black">Total</p>
            <p className="text-2xl font-black font-display text-black">{totalCategories}</p>
            <p className="text-[10px] font-bold text-black">Kategori</p>
          </div>
          <div className="p-3 bg-neo-pink rounded-xl border-2 border-black shadow-neo-sm text-center min-w-0">
            <p className="text-[10px] font-black uppercase text-black">Pengeluaran</p>
            <p className="text-2xl font-black font-display text-black">{expenseCount}</p>
            <p className="text-[10px] font-bold text-black">Kategori</p>
          </div>
          <div className="p-3 bg-neo-cyan rounded-xl border-2 border-black shadow-neo-sm text-center min-w-0">
            <p className="text-[10px] font-black uppercase text-black">Pemasukan</p>
            <p className="text-2xl font-black font-display text-black">{incomeCount}</p>
            <p className="text-[10px] font-bold text-black">Kategori</p>
          </div>
        </div>
      </div>

      {/* ── FILTER & SEARCH ── */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-1 bg-white dark:bg-neo-cardDark p-2 rounded-xl border-2 border-black dark:border-white shadow-neo dark:shadow-neo-dark flex-shrink-0">
          {(['all', 'expense', 'income', 'both'] as FilterType[]).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all ${
                filter === f
                  ? 'bg-neo-yellow text-black border-2 border-black shadow-neo-sm'
                  : 'text-black dark:text-white hover:bg-neo-yellow/30'
              }`}
            >
              {f === 'all' ? 'Semua' : f === 'expense' ? 'Pengeluaran' : f === 'income' ? 'Pemasukan' : 'Keduanya'}
            </button>
          ))}
        </div>

        <div className="flex-1 relative">
          <i className="ph-bold ph-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-black dark:text-white text-sm pointer-events-none"></i>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Cari nama kategori..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border-2 border-black dark:border-white bg-white dark:bg-neo-cardDark text-black dark:text-white font-bold text-xs focus:outline-none focus:ring-2 focus:ring-neo-yellow shadow-neo dark:shadow-neo-dark"
          />
        </div>
      </div>

      {/* ── CATEGORY GRID ── */}
      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="flex flex-col items-center gap-3">
            <i className="ph-bold ph-spinner-gap animate-spin text-4xl text-black dark:text-white"></i>
            <p className="font-black text-sm text-black dark:text-white">Memuat kategori...</p>
          </div>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-neo-cardDark rounded-3xl border-[3px] border-black dark:border-white p-10 shadow-neo dark:shadow-neo-dark text-center">
          <i className="ph-bold ph-folder-notch-open text-4xl text-black dark:text-white mb-3 block"></i>
          <p className="font-black text-sm text-black dark:text-white mb-1">
            {search ? `Tidak ada kategori yang cocok dengan "${search}"` : 'Belum ada kategori'}
          </p>
          <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
            {search ? 'Coba kata kunci lain' : 'Klik "Tambah Kategori" untuk mulai'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((cat, idx) => {
            const stats = getStats(cat.name);
            const typeConf = TYPE_CONFIG[cat.type];
            const iconColor = cat.color || '#FFE600';

            return (
              <div
                key={`${cat.id}-${idx}`}
                className="bg-white dark:bg-neo-cardDark rounded-2xl border-2 border-black dark:border-white shadow-neo dark:shadow-neo-dark p-4 flex flex-col justify-between hover:shadow-neo-lg transition-all min-w-0"
              >
                {/* Top */}
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className="w-11 h-11 rounded-xl border-2 border-black flex items-center justify-center shrink-0 text-black shadow-neo-sm"
                      style={{ backgroundColor: iconColor }}
                    >
                      <i className={`ph-bold ${cat.icon} text-2xl`}></i>
                    </div>
                    <div className="min-w-0">
                      <h4 className="text-sm font-black text-black dark:text-white truncate">{cat.name}</h4>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-black px-2 py-0.5 rounded-full border border-black mt-0.5 ${typeConf.bg} text-black`}>
                        <i className={`ph-bold ${typeConf.icon} text-xs`}></i>
                        {typeConf.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Usage stats */}
                <div className="grid grid-cols-3 gap-1.5 mb-3 text-center">
                  <div className="bg-neo-cream dark:bg-slate-800 rounded-lg p-1.5 border border-black dark:border-slate-600">
                    <p className="text-[9px] font-black uppercase text-slate-600 dark:text-slate-400">Transaksi</p>
                    <p className="text-sm font-black text-black dark:text-white">{stats.count}</p>
                  </div>
                  <div className="bg-neo-lime/30 rounded-lg p-1.5 border border-black dark:border-slate-600">
                    <p className="text-[9px] font-black uppercase text-slate-600 dark:text-slate-400">Masuk</p>
                    <p className="text-[10px] font-black text-black dark:text-white truncate">
                      {stats.income > 0 ? formatIDR(stats.income).replace('Rp\u00a0', '') : '-'}
                    </p>
                  </div>
                  <div className="bg-neo-pink/30 rounded-lg p-1.5 border border-black dark:border-slate-600">
                    <p className="text-[9px] font-black uppercase text-slate-600 dark:text-slate-400">Keluar</p>
                    <p className="text-[10px] font-black text-black dark:text-white truncate">
                      {stats.expense > 0 ? formatIDR(stats.expense).replace('Rp\u00a0', '') : '-'}
                    </p>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-end gap-2 pt-2 border-t-2 border-black dark:border-white">
                  <button
                    onClick={() => onEdit(cat)}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-neo-cyan text-black border border-black neo-btn text-xs font-black"
                    title="Ubah Kategori"
                  >
                    <i className="ph-bold ph-pencil-simple text-sm"></i> Edit
                  </button>
                  <button
                    onClick={() => onDelete(cat)}
                    className="flex-1 flex items-center justify-center gap-1 py-1.5 rounded-lg bg-neo-pink text-black border border-black neo-btn text-xs font-black"
                    title="Hapus Kategori"
                  >
                    <i className="ph-bold ph-trash text-sm"></i> Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Migration hint */}
      <div className="bg-neo-yellow/20 dark:bg-slate-800 rounded-2xl border-2 border-black dark:border-white p-4">
        <div className="flex items-start gap-3">
          <i className="ph-bold ph-info text-xl text-black dark:text-neo-yellow shrink-0 mt-0.5"></i>
          <div>
            <p className="text-xs font-black text-black dark:text-white mb-1">Catatan Database</p>
            <p className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Untuk mengaktifkan penyimpanan kategori ke Supabase, jalankan SQL migration di{' '}
              <strong>Supabase Dashboard → SQL Editor</strong>.
              File SQL tersedia di <code className="bg-black text-neo-yellow px-1 rounded text-[10px]">supabase/schema_categories.sql</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
