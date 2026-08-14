"use client";

import React from "react";
import { Budget, Transaction } from "@/types";
import { formatIDR } from "@/lib/calculations";
import { categoryIcons } from "@/lib/constants";

interface BudgetViewProps {
  budgets: Budget[];
  transactions: Transaction[];
  openAddBudgetModal: () => void;
  openEditBudgetModal: (budget: Budget) => void;
  openDeleteBudgetModal: (category: string) => void;
}

export const BudgetView: React.FC<BudgetViewProps> = ({
  budgets,
  transactions,
  openAddBudgetModal,
  openEditBudgetModal,
  openDeleteBudgetModal,
}) => {
  let totalAllocated = 0;
  let totalSpentFromBudgets = 0;

  const cardsData = budgets.map((b) => {
    const spent = transactions
      .filter((t) => t.type === 'expense' && t.category.toLowerCase() === b.category.toLowerCase())
      .reduce((acc, t) => acc + t.amount, 0);

    totalAllocated += b.limit;
    totalSpentFromBudgets += spent;

    const percent = Math.min(Math.round((spent / b.limit) * 100), 100);
    const isOver = spent > b.limit;

    let barColor = 'bg-neo-lime';
    let badgeClass = 'bg-neo-lime text-black';
    let statusText = 'Aman';

    if (isOver) {
      barColor = 'bg-neo-pink';
      badgeClass = 'bg-neo-pink text-black';
      statusText = 'Melebihi';
    } else if (percent >= 80) {
      barColor = 'bg-neo-yellow';
      badgeClass = 'bg-neo-yellow text-black';
      statusText = 'Waspada';
    }

    const icon = categoryIcons[b.category] || 'ph-target';

    return {
      budget: b,
      spent,
      percent,
      isOver,
      barColor,
      badgeClass,
      statusText,
      icon,
    };
  });

  const remainingAllocated = totalAllocated - totalSpentFromBudgets;

  return (
    <div id="view-budget" className="tab-content max-w-7xl mx-auto space-y-6">
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl border-[3px] border-black dark:border-white p-4 sm:p-6 shadow-neo dark:shadow-neo-dark">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="min-w-0">
            <h2 className="text-xl sm:text-2xl font-black font-display text-black dark:text-white flex items-center gap-2">
              <i className="ph-bold ph-target text-neo-pink"></i> Manajemen Anggaran Bulanan
            </h2>
            <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mt-1">
              Tetapkan batas pengeluaran per kategori untuk menjaga alokasi tabungan tetap terkontrol.
            </p>
          </div>
          <button
            onClick={openAddBudgetModal}
            className="px-4 py-2.5 rounded-xl bg-neo-yellow text-black neo-btn text-xs font-black flex items-center justify-center gap-2 shrink-0"
          >
            <i className="ph-bold ph-plus text-base"></i>
            <span>Atur Anggaran Baru</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-2xl bg-neo-cream dark:bg-slate-900 border-2 border-black dark:border-white">
          <div className="p-3 bg-white text-black rounded-xl border-2 border-black shadow-neo-sm min-w-0">
            <p className="text-[11px] font-black uppercase text-slate-600">Total Dialokasikan</p>
            <p className="text-xl font-black font-display text-black mt-1 truncate" id="budget-stat-total">
              {formatIDR(totalAllocated)}
            </p>
          </div>
          <div className="p-3 bg-neo-pink text-black rounded-xl border-2 border-black shadow-neo-sm min-w-0">
            <p className="text-[11px] font-black uppercase text-black">Total Terpakai</p>
            <p className="text-xl font-black font-display text-black mt-1 truncate" id="budget-stat-used">
              {formatIDR(totalSpentFromBudgets)}
            </p>
          </div>
          <div className="p-3 bg-neo-lime text-black rounded-xl border-2 border-black shadow-neo-sm min-w-0">
            <p className="text-[11px] font-black uppercase text-black">Sisa Anggaran</p>
            <p className="text-xl font-black font-display text-black mt-1 truncate" id="budget-stat-remaining">
              {remainingAllocated < 0 ? "Rp 0 (Over)" : formatIDR(remainingAllocated)}
            </p>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
          <h3 className="text-base font-black font-display text-black dark:text-white">
            Alokasi Anggaran Kategori
          </h3>
          <span
            className="text-xs font-black bg-neo-yellow text-black px-3 py-1 rounded-full border-2 border-black shadow-neo-sm shrink-0"
            id="budget-count-label"
          >
            {budgets.length} Pos Anggaran Aktif
          </span>
        </div>

        <div id="budget-cards-container" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {budgets.length === 0 ? (
            <div className="col-span-full text-center py-10 bg-neo-cream dark:bg-slate-900 rounded-2xl border-2 border-dashed border-black dark:border-white">
              <i className="ph-bold ph-target text-3xl text-black dark:text-white mb-2 inline-block"></i>
              <p className="text-xs font-black text-black dark:text-white">
                Belum ada anggaran. Klik &quot;Atur Anggaran Baru&quot; untuk mulai.
              </p>
            </div>
          ) : (
            cardsData.map(({ budget, spent, percent, isOver, barColor, badgeClass, statusText, icon }) => (
              <div
                key={budget.category}
                className="bg-white dark:bg-neo-cardDark p-5 rounded-2xl border-2 border-black dark:border-white shadow-neo flex flex-col justify-between min-w-0"
              >
                <div>
                  <div className="flex items-center justify-between mb-3 gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-neo-yellow text-black border-2 border-black flex items-center justify-center font-black shrink-0">
                        <i className={`ph-bold ${icon} text-xl`}></i>
                      </div>
                      <div className="min-w-0">
                        <h4 className="text-sm font-black font-display text-black dark:text-white truncate">
                          {budget.category}
                        </h4>
                        <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300 truncate">
                          Batas: {formatIDR(budget.limit)}
                        </p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black border border-black ${badgeClass} shrink-0 whitespace-nowrap`}>
                      {statusText} ({percent}%)
                    </span>
                  </div>

                  <div className="space-y-1.5 my-3">
                    <div className="flex justify-between text-xs font-black gap-2">
                      <span className="text-slate-600 dark:text-slate-300 shrink-0">Terpakai</span>
                      <span className={`${isOver ? 'text-neo-pink font-extrabold' : 'text-black dark:text-white'} truncate`}>
                        {formatIDR(spent)}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-neo-cream rounded-full border-2 border-black overflow-hidden p-0.5">
                      <div className={`h-full ${barColor} rounded-full transition-all duration-300`} style={{ width: `${percent}%` }}></div>
                    </div>
                    <div className="flex justify-between text-[10px] font-bold text-slate-600 dark:text-slate-300 pt-0.5 gap-2">
                      <span className="shrink-0">0%</span>
                      <span className="truncate">
                        Sisa: {isOver ? 'Rp 0' : formatIDR(budget.limit - spent)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t-2 border-black dark:border-white">
                  <button
                    onClick={() => openEditBudgetModal(budget)}
                    className="p-1.5 rounded-lg bg-neo-cyan text-black border border-black neo-btn"
                    title="Ubah Limit"
                  >
                    <i className="ph-bold ph-pencil-simple text-sm"></i>
                  </button>
                  <button
                    onClick={() => openDeleteBudgetModal(budget.category)}
                    className="p-1.5 rounded-lg bg-neo-pink text-black border border-black neo-btn"
                    title="Hapus Anggaran"
                  >
                    <i className="ph-bold ph-trash text-sm"></i>
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
