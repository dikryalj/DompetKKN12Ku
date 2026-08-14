"use client";

import React, { useEffect, useState } from "react";
import { Budget, Category } from "@/types";

interface BudgetModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingBudget: Budget | null;
  categories: Category[];
  onSubmit: (category: string, limit: number) => void;
}

export const BudgetModal: React.FC<BudgetModalProps> = ({
  isOpen,
  onClose,
  editingBudget,
  categories,
  onSubmit,
}) => {
  const [category, setCategory] = useState("Makanan");
  const [limit, setLimit] = useState<string>("");

  useEffect(() => {
    if (editingBudget) {
      setCategory(editingBudget.category);
      setLimit(editingBudget.limit.toString());
    } else {
      setCategory("Makanan");
      setLimit("");
    }
  }, [editingBudget, isOpen]);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numLimit = parseFloat(limit);
    if (!category || isNaN(numLimit) || numLimit < 10000) return;

    onSubmit(category, numLimit);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      id="budget-modal"
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 border-[3px] border-black dark:border-white shadow-neo-lg dark:shadow-neo-dark transform transition-transform duration-200">
        <div className="flex items-center justify-between mb-5 bg-neo-purple p-3 rounded-2xl border-2 border-black gap-2">
          <h3 className="text-base sm:text-lg font-black font-display text-black" id="budget-modal-title">
            {editingBudget ? "Ubah Batas Anggaran" : "Atur Anggaran Kategori"}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black text-white hover:bg-neo-pink hover:text-black flex items-center justify-center border-2 border-black font-black shrink-0"
          >
            <i className="ph-bold ph-x text-lg"></i>
          </button>
        </div>

        <form id="budget-form" onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label htmlFor="budget-category" className="block text-xs font-black uppercase text-black dark:text-white mb-1">
              Pilih Kategori
            </label>
            <select
              id="budget-category"
              required
              disabled={!!editingBudget}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white disabled:opacity-60"
            >
              {categories
                .filter(c => c.type === 'expense' || c.type === 'both')
                .map(c => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))
              }
            </select>
          </div>

          <div>
            <label htmlFor="budget-limit" className="block text-xs font-black uppercase text-black dark:text-white mb-1">
              Batas Maksimal (Rp)
            </label>
            <input
              type="number"
              id="budget-limit"
              required
              min="10000"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
              placeholder="Contoh: 1500000"
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white"
            />

            <div className="mt-2">
              <span className="block text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                Preset Batas:
              </span>
              <div className="flex flex-wrap gap-1">
                {[
                  { label: "300K", val: 300000 },
                  { label: "500K", val: 500000 },
                  { label: "1 Jt", val: 1000000 },
                  { label: "2 Jt", val: 2000000 },
                  { label: "5 Jt", val: 5000000 },
                ].map((p) => (
                  <button
                    key={p.val}
                    type="button"
                    onClick={() => setLimit(p.val.toString())}
                    className="px-2 py-1 text-[10px] font-black rounded-lg bg-neo-yellow text-black border border-black neo-btn"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-neo-yellow text-black font-black text-xs neo-btn mt-2"
          >
            Simpan Anggaran
          </button>
        </form>
      </div>
    </div>
  );
};
