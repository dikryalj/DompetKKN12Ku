"use client";

import React, { useEffect, useState } from "react";
import { ActiveTab, Budget, Category, ExportFormat, ExportPeriod, Transaction } from "@/types";
import { useTransactions } from "@/hooks/useTransactions";
import { useBudgets } from "@/hooks/useBudgets";
import { useCategories } from "@/hooks/useCategories";
import { useDarkMode } from "@/hooks/useDarkMode";
import { downloadExcel, downloadPDF } from "@/lib/export";

import { Header } from "@/components/Header";
import { MobileFAB } from "@/components/MobileFAB";
import { ToastNotification } from "@/components/ToastNotification";
import { DashboardView } from "@/components/views/DashboardView";
import { TransactionsView } from "@/components/views/TransactionsView";
import { ReportsView } from "@/components/views/ReportsView";
import { BudgetView } from "@/components/views/BudgetView";
import { CategoriesView } from "@/components/views/CategoriesView";

import { TransactionModal } from "@/components/modals/TransactionModal";
import { BudgetModal } from "@/components/modals/BudgetModal";
import { CategoryModal } from "@/components/modals/CategoryModal";
import { ExportModal } from "@/components/modals/ExportModal";
import { ConfirmModal } from "@/components/modals/ConfirmModal";

export default function Home() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const { toggleDarkMode } = useDarkMode();

  const {
    transactions,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    fetchTransactionsByRange,
  } = useTransactions();

  const {
    budgets,
    addOrUpdateBudget,
    deleteBudget,
  } = useBudgets();

  const {
    categories,
    loading: categoriesLoading,
    addCategory,
    updateCategory,
    deleteCategory,
  } = useCategories();

  // ── Modals state ──────────────────────────────────────────
  const [isTrxModalOpen, setIsTrxModalOpen] = useState(false);
  const [editingTrx, setEditingTrx] = useState<Transaction | null>(null);

  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState<{
    title: string;
    description: string;
    onConfirm: () => void;
  }>({
    title: "",
    description: "",
    onConfirm: () => {},
  });

  // ── Toast ─────────────────────────────────────────────────
  const [toastMessage, setToastMessage] = useState("");
  const [showToastState, setShowToastState] = useState(false);

  const showToast = (message: string) => {
    setToastMessage(message);
    setShowToastState(true);
    setTimeout(() => setShowToastState(false), 3500);
  };

  // ── Escape key close ──────────────────────────────────────
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isConfirmModalOpen) setIsConfirmModalOpen(false);
        else if (isTrxModalOpen) setIsTrxModalOpen(false);
        else if (isBudgetModalOpen) setIsBudgetModalOpen(false);
        else if (isCategoryModalOpen) setIsCategoryModalOpen(false);
        else if (isExportModalOpen) setIsExportModalOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isConfirmModalOpen, isTrxModalOpen, isBudgetModalOpen, isCategoryModalOpen, isExportModalOpen]);

  // ── Transaction handlers ──────────────────────────────────
  const handleOpenAddTrx = () => { setEditingTrx(null); setIsTrxModalOpen(true); };
  const handleOpenEditTrx = (trx: Transaction) => { setEditingTrx(trx); setIsTrxModalOpen(true); };

  const handleSaveTrx = async (data: {
    title: string; amount: number; category: string; type: "income" | "expense"; note: string;
  }) => {
    if (editingTrx) {
      await updateTransaction(editingTrx.id, data);
      showToast("Transaksi berhasil diperbarui!");
    } else {
      await addTransaction(data);
      showToast("Transaksi berhasil ditambahkan!");
    }
  };

  const handleAskDeleteTrx = (id: number, title: string) => {
    setConfirmConfig({
      title: "Hapus transaksi?",
      description: `"${title}" akan dihapus permanen dari catatan.`,
      onConfirm: async () => {
        await deleteTransaction(id);
        showToast("Transaksi berhasil dihapus");
      },
    });
    setIsConfirmModalOpen(true);
  };

  // ── Budget handlers ───────────────────────────────────────
  const handleOpenAddBudget = () => { setEditingBudget(null); setIsBudgetModalOpen(true); };
  const handleOpenEditBudget = (budget: Budget) => { setEditingBudget(budget); setIsBudgetModalOpen(true); };

  const handleSaveBudget = async (category: string, limit: number) => {
    await addOrUpdateBudget(category, limit);
    showToast(`Anggaran ${category} berhasil disimpan!`);
  };

  const handleAskDeleteBudget = (category: string) => {
    setConfirmConfig({
      title: "Hapus anggaran?",
      description: `Batas anggaran untuk kategori "${category}" akan dihapus.`,
      onConfirm: async () => {
        await deleteBudget(category);
        showToast(`Anggaran ${category} dihapus`);
      },
    });
    setIsConfirmModalOpen(true);
  };

  // ── Category handlers ─────────────────────────────────────
  const handleOpenAddCategory = () => { setEditingCategory(null); setIsCategoryModalOpen(true); };
  const handleOpenEditCategory = (cat: Category) => { setEditingCategory(cat); setIsCategoryModalOpen(true); };

  const handleSaveCategory = async (name: string, type: Category['type'], icon: string, color?: string) => {
    if (editingCategory?.id) {
      await updateCategory(editingCategory.id, { name, type, icon, color });
      showToast(`Kategori "${name}" berhasil diperbarui!`);
    } else {
      await addCategory(name, type, icon, color);
      showToast(`Kategori "${name}" berhasil ditambahkan!`);
    }
  };

  const handleAskDeleteCategory = (cat: Category) => {
    const usedInTransactions = transactions.some(t =>
      t.category.toLowerCase() === cat.name.toLowerCase()
    );
    setConfirmConfig({
      title: "Hapus kategori?",
      description: usedInTransactions
        ? `⚠️ Kategori "${cat.name}" digunakan oleh ${transactions.filter(t => t.category.toLowerCase() === cat.name.toLowerCase()).length} transaksi. Transaksi yang ada tidak akan terhapus, namun kategoriny tidak lagi tersedia di daftar.`
        : `Kategori "${cat.name}" akan dihapus permanen.`,
      onConfirm: async () => {
        if (cat.id) {
          await deleteCategory(cat.id);
          showToast(`Kategori "${cat.name}" berhasil dihapus`);
        }
      },
    });
    setIsConfirmModalOpen(true);
  };

  // ── Export handlers ───────────────────────────────────────
  const handleExecuteExport = async (period: ExportPeriod, format: ExportFormat) => {
    if (format === "excel") {
      const success = await downloadExcel(transactions, period);
      if (success) showToast(`Laporan Excel (${period}) berhasil diunduh!`);
      else showToast("Tidak ada transaksi untuk diekspor");
    } else {
      const success = await downloadPDF(transactions, period);
      if (success) showToast(`Laporan PDF (${period}) berhasil diunduh!`);
      else showToast("Tidak ada transaksi untuk diekspor");
    }
  };

  return (
    <>
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        toggleDarkMode={toggleDarkMode}
        openExportModal={() => setIsExportModalOpen(true)}
        openTransactionModal={handleOpenAddTrx}
      />

      <MobileFAB onClick={handleOpenAddTrx} />

      {activeTab === "dashboard" && (
        <DashboardView
          transactions={transactions}
          setActiveTab={setActiveTab}
        />
      )}

      {activeTab === "transactions" && (
        <TransactionsView
          transactions={transactions}
          openAddModal={handleOpenAddTrx}
          openEditModal={handleOpenEditTrx}
          openDeleteModal={handleAskDeleteTrx}
        />
      )}

      {activeTab === "reports" && (
        <ReportsView
          transactions={transactions}
          fetchTransactionsByRange={fetchTransactionsByRange}
          onExportSuccess={showToast}
        />
      )}

      {activeTab === "budget" && (
        <BudgetView
          budgets={budgets}
          transactions={transactions}
          openAddBudgetModal={handleOpenAddBudget}
          openEditBudgetModal={handleOpenEditBudget}
          openDeleteBudgetModal={handleAskDeleteBudget}
        />
      )}

      {activeTab === "categories" && (
        <CategoriesView
          categories={categories}
          transactions={transactions}
          loading={categoriesLoading}
          onAdd={handleOpenAddCategory}
          onEdit={handleOpenEditCategory}
          onDelete={handleAskDeleteCategory}
        />
      )}

      <TransactionModal
        isOpen={isTrxModalOpen}
        onClose={() => setIsTrxModalOpen(false)}
        editingTransaction={editingTrx}
        categories={categories}
        onSubmit={handleSaveTrx}
      />

      <BudgetModal
        isOpen={isBudgetModalOpen}
        onClose={() => setIsBudgetModalOpen(false)}
        editingBudget={editingBudget}
        categories={categories}
        onSubmit={handleSaveBudget}
      />

      <CategoryModal
        isOpen={isCategoryModalOpen}
        onClose={() => setIsCategoryModalOpen(false)}
        editingCategory={editingCategory}
        onSubmit={handleSaveCategory}
      />

      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        onExecuteExport={handleExecuteExport}
      />

      <ConfirmModal
        isOpen={isConfirmModalOpen}
        onClose={() => setIsConfirmModalOpen(false)}
        title={confirmConfig.title}
        description={confirmConfig.description}
        onConfirm={confirmConfig.onConfirm}
      />

      <ToastNotification message={toastMessage} show={showToastState} />
    </>
  );
}
