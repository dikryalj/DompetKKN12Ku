"use client";

import React, { useState } from "react";
import { SortOption, Transaction } from "@/types";
import { formatIDR } from "@/lib/calculations";

interface TransactionsViewProps {
  transactions: Transaction[];
  openAddModal: () => void;
  openEditModal: (transaction: Transaction) => void;
  openDeleteModal: (id: number, title: string) => void;
}

export const TransactionsView: React.FC<TransactionsViewProps> = ({
  transactions,
  openAddModal,
  openEditModal,
  openDeleteModal,
}) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Filtering and sorting logic matching dompetkkn12ku.html
  let filtered = transactions.filter(
    (t) =>
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (sortBy === "highest") {
    filtered = [...filtered].sort((a, b) => b.amount - a.amount);
  } else if (sortBy === "lowest") {
    filtered = [...filtered].sort((a, b) => a.amount - b.amount);
  } else if (sortBy === "oldest") {
    filtered = [...filtered].slice().reverse();
  }

  return (
    <div id="view-transactions" className="tab-content max-w-7xl mx-auto">
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl border-[3px] border-black dark:border-white p-4 sm:p-6 shadow-neo dark:shadow-neo-dark">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-black font-display text-black dark:text-white">
              Daftar Transaksi Lengkap
            </h2>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
              Kelola dan tinjau semua catatan transaksi keuangan Anda
            </p>
          </div>
          <div className="flex flex-col xs:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <div className="relative w-full sm:w-64">
              <i className="ph-bold ph-magnifying-glass absolute left-3.5 top-1/2 -translate-y-1/2 text-black dark:text-white font-bold"></i>
              <input
                type="text"
                id="search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari transaksi..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl neo-input text-xs font-bold"
              />
            </div>
            <div className="flex items-center gap-2">
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="flex-1 sm:flex-none px-3 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="highest">Jumlah Tertinggi</option>
                <option value="lowest">Jumlah Terendah</option>
              </select>
              <button
                onClick={openAddModal}
                className="px-4 py-2.5 rounded-xl bg-neo-yellow text-black neo-btn text-xs font-black flex items-center gap-1.5 shrink-0"
              >
                <i className="ph-bold ph-plus"></i> <span className="hidden xs:inline">Tambah</span>
              </button>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto -mx-1 px-1">
          <table className="w-full text-left text-xs responsive-table">
            <thead>
              <tr className="border-b-2 border-black dark:border-white text-black dark:text-white font-black uppercase font-display">
                <th className="pb-3 pl-2">Tanggal</th>
                <th className="pb-3">Judul / Deskripsi</th>
                <th className="pb-3">Kategori</th>
                <th className="pb-3">Tipe</th>
                <th className="pb-3 text-right pr-2">Jumlah</th>
                <th className="pb-3 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody id="full-transactions-table" className="divide-y-2 divide-slate-200 dark:divide-slate-800 font-bold">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-black dark:text-white font-bold">
                    Tidak ada transaksi ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((trx) => {
                  const isIncome = trx.type === "income";
                  const badgeBg = isIncome ? "bg-neo-lime text-black" : "bg-neo-pink text-black";

                  return (
                    <tr key={trx.id} className="hover:bg-neo-yellow/30 transition-colors">
                      <td className="py-3 pl-2 text-black dark:text-white" data-label="Tanggal">
                        {trx.date}
                      </td>
                      <td className="py-3 font-black text-black dark:text-white" data-label="Deskripsi">
                        <span className="block max-w-[220px] truncate" title={trx.title}>
                          {trx.title}
                        </span>
                      </td>
                      <td className="py-3" data-label="Kategori">
                        <span className="px-2.5 py-1 rounded-lg bg-white text-black border border-black text-[10px] font-black">
                          {trx.category}
                        </span>
                      </td>
                      <td className="py-3" data-label="Tipe">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black border border-black ${badgeBg}`}>
                          {isIncome ? "Pemasukan" : "Pengeluaran"}
                        </span>
                      </td>
                      <td className="py-3 text-right pr-2 font-black text-black dark:text-white whitespace-nowrap" data-label="Jumlah">
                        {isIncome ? "+" : "-"} {formatIDR(trx.amount)}
                      </td>
                      <td className="py-3 text-center rt-actions" data-label="Aksi">
                        <button
                          onClick={() => openEditModal(trx)}
                          className="p-1.5 rounded-lg bg-neo-cyan text-black border border-black neo-btn"
                          title="Ubah"
                        >
                          <i className="ph-bold ph-pencil-simple text-base"></i>
                        </button>
                        <button
                          onClick={() => openDeleteModal(trx.id, trx.title)}
                          className="p-1.5 rounded-lg bg-neo-pink text-black border border-black neo-btn"
                          title="Hapus"
                        >
                          <i className="ph-bold ph-trash text-base"></i>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
