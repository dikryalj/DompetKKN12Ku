"use client";

import React, { useEffect, useState } from "react";
import { Category, Transaction, TransactionType } from "@/types";

interface TransactionModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingTransaction: Transaction | null;
  categories: Category[];
  onSubmit: (data: {
    title: string;
    amount: number;
    category: string;
    type: TransactionType;
    note: string;
  }) => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  isOpen,
  onClose,
  editingTransaction,
  categories,
  onSubmit,
}) => {
  const [type, setType] = useState<TransactionType>("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [category, setCategory] = useState("Makanan");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (editingTransaction) {
      setType(editingTransaction.type);
      setTitle(editingTransaction.title);
      setAmount(editingTransaction.amount.toString());
      setCategory(editingTransaction.category);
      setNote(editingTransaction.note || "");
    } else {
      setType("expense");
      setTitle("");
      setAmount("");
      setCategory("Makanan");
      setNote("");
    }
  }, [editingTransaction, isOpen]);

  const handleTypeChange = (newType: TransactionType) => {
    setType(newType);
    const options = categories.filter(c => c.type === newType || c.type === 'both');
    if (!options.find(c => c.name === category)) {
      setCategory(options[0]?.name ?? '');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!title.trim() || isNaN(numAmount) || numAmount <= 0) return;

    onSubmit({
      title: title.trim(),
      amount: numAmount,
      category,
      type,
      note: note.trim(),
    });
    onClose();
  };

  if (!isOpen) return null;

  const currentCategoryOptions = categories.filter(c => c.type === type || c.type === 'both');

  return (
    <div
      id="transaction-modal"
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl max-w-md w-full max-h-[90vh] overflow-y-auto p-5 sm:p-6 border-[3px] border-black dark:border-white shadow-neo-lg dark:shadow-neo-dark transform transition-transform duration-200">
        <div className="flex items-center justify-between mb-5 bg-neo-cyan p-3 rounded-2xl border-2 border-black gap-2">
          <h3 className="text-base sm:text-lg font-black font-display text-black" id="transaction-modal-title">
            {editingTransaction ? "Ubah Transaksi" : "Tambah Transaksi"}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black text-white hover:bg-neo-pink hover:text-black flex items-center justify-center border-2 border-black font-black shrink-0"
          >
            <i className="ph-bold ph-x text-lg"></i>
          </button>
        </div>

        <form id="add-transaction-form" onSubmit={handleFormSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-black uppercase text-black dark:text-white mb-1.5">
              Tipe Transaksi
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleTypeChange("expense")}
                id="type-expense-btn"
                className={`py-2.5 px-3 rounded-xl border-2 border-black text-xs font-black flex items-center justify-center gap-2 neo-btn ${
                  type === "expense" ? "bg-neo-pink text-black" : "bg-white text-black"
                }`}
              >
                <i className="ph-bold ph-arrow-up-right text-base"></i> Pengeluaran
              </button>
              <button
                type="button"
                onClick={() => handleTypeChange("income")}
                id="type-income-btn"
                className={`py-2.5 px-3 rounded-xl border-2 border-black text-xs font-black flex items-center justify-center gap-2 neo-btn ${
                  type === "income" ? "bg-neo-lime text-black" : "bg-white text-black"
                }`}
              >
                <i className="ph-bold ph-arrow-down-left text-base"></i> Pemasukan
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="trx-title" className="block text-xs font-black uppercase text-black dark:text-white mb-1">
              Deskripsi / Nama
            </label>
            <input
              type="text"
              id="trx-title"
              required
              maxLength={60}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Nasi Padang, Gaji, dll"
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="trx-amount" className="block text-xs font-black uppercase text-black dark:text-white mb-1">
                Jumlah (Rp)
              </label>
              <input
                type="number"
                id="trx-amount"
                required
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="50000"
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white"
              />

              <div className="mt-2">
                <span className="block text-[10px] font-black uppercase text-slate-700 dark:text-slate-300 mb-1">
                  Pilih Cepat:
                </span>
                <div className="flex flex-wrap gap-1">
                  {[5000, 10000, 20000, 50000, 75000, 100000].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setAmount(preset.toString())}
                      className="px-2 py-1 text-[10px] font-black rounded-lg bg-neo-yellow text-black border border-black neo-btn"
                    >
                      {preset >= 1000 ? `${preset / 1000}K` : preset}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="trx-category" className="block text-xs font-black uppercase text-black dark:text-white mb-1">
                Kategori
              </label>
              <select
                id="trx-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white"
              >
                {currentCategoryOptions.map((cat) => (
                  <option key={cat.name} value={cat.name}>
                    {cat.name}
                  </option>
                ))}
              </select>

              <label htmlFor="trx-note" className="block text-xs font-black uppercase text-black dark:text-white mb-1 mt-3">
                Catatan (opsional)
              </label>
              <input
                type="text"
                id="trx-note"
                maxLength={80}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Detail tambahan..."
                className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-xl bg-neo-lime text-black font-black text-xs neo-btn mt-2"
            id="trx-submit-btn"
          >
            {editingTransaction ? "Simpan Perubahan" : "Simpan Transaksi"}
          </button>
        </form>
      </div>
    </div>
  );
};
