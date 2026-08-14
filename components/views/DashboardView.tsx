"use client";

import React, { useState } from "react";
import { ActiveTab, Timeframe, Transaction, TransactionFilter } from "@/types";
import {
  calculateDailyAverages,
  calculateSavingsHealth,
  calculateTotals,
  escapeHtml,
  formatIDR,
  getCategoryBreakdown,
  getDynamicChartData,
} from "@/lib/calculations";
import { categoryColors } from "@/lib/constants";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface DashboardViewProps {
  transactions: Transaction[];
  setActiveTab: (tab: ActiveTab) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  transactions,
  setActiveTab,
}) => {
  const [activeTimeframe, setActiveTimeframe] = useState<Timeframe>("bulan");
  const [activeFilter, setActiveFilter] = useState<TransactionFilter>("all");

  const { totalIncome, totalExpense, netBalance } = calculateTotals(transactions);
  const { avgIncome, avgExpense } = calculateDailyAverages(transactions);
  const savingsHealth = calculateSavingsHealth(transactions);
  const categoryData = getCategoryBreakdown(transactions);

  // Dynamic Chart Data calculated from actual transactions!
  const currentChartData = getDynamicChartData(activeTimeframe, transactions);

  // Filter feed transactions
  const filteredFeed = transactions.filter((t) => {
    if (activeFilter === "all") return true;
    return t.type === activeFilter;
  });

  // Trend logic
  let trendText = "+0% bulan ini";
  let isSurplus = true;
  if (totalIncome === 0 && totalExpense === 0) {
    trendText = "Belum ada data";
  } else if (totalIncome >= totalExpense) {
    const pct = totalExpense === 0 ? 100 : Math.round(((totalIncome - totalExpense) / (totalIncome || 1)) * 100);
    trendText = `Surplus ${pct}%`;
    isSurplus = true;
  } else {
    const pct = Math.round(((totalExpense - totalIncome) / (totalExpense || 1)) * 100);
    trendText = `Defisit ${pct}%`;
    isSurplus = false;
  }

  // Bar chart options & data
  const barChartConfig = {
    labels: currentChartData.labels,
    datasets: [
      {
        label: "Pemasukan",
        data: currentChartData.income,
        backgroundColor: "#B0FF00",
        borderColor: "#000000",
        borderWidth: 2,
        borderRadius: 6,
        barPercentage: 0.65,
      },
      {
        label: "Pengeluaran",
        data: currentChartData.expense,
        backgroundColor: "#FF66C4",
        borderColor: "#000000",
        borderWidth: 2,
        borderRadius: 6,
        barPercentage: 0.65,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: "#000000",
        titleColor: "#FFE600",
        titleFont: { weight: 800, size: 12 },
        bodyFont: { weight: 700, size: 11 },
        padding: 12,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          label: function (context: any) {
            let label = context.dataset.label || "";
            if (label) {
              label += ": ";
            }
            if (context.parsed.y !== null) {
              label += formatIDR(context.parsed.y * 1000000);
            }
            return label;
          },
        },
      },
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { size: 11, weight: 700 }, color: "#000000" },
      },
      y: {
        border: { width: 2, color: "#000000" },
        grid: { color: "rgba(0, 0, 0, 0.08)" },
        beginAtZero: true,
        ticks: {
          font: { size: 10, weight: 700 },
          color: "#000000",
          maxTicksLimit: 6,
          padding: 6,
          callback: function (val: any) {
            if (val === 0) return "0";
            if (Math.abs(val) < 1) {
              return (val * 1000).toFixed(0) + " rb";
            }
            return val + " jt";
          },
        },
      },
    },
  };

  // Doughnut chart config
  const doughnutColors = categoryData.labels.map(
    (_, i) => categoryColors[i % categoryColors.length]
  );
  const doughnutChartConfig = {
    labels: categoryData.labels,
    datasets: [
      {
        data: categoryData.data,
        backgroundColor: doughnutColors,
        borderColor: "#000000",
        borderWidth: 2,
      },
    ],
  };

  const doughnutChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: (ctx: any) => `${ctx.label}: ${formatIDR(ctx.parsed)}`,
        },
      },
    },
  };

  return (
    <div id="view-dashboard" className="tab-content max-w-7xl mx-auto">
      <main className="bg-neo-cream dark:bg-slate-900/60 p-3 sm:p-6 rounded-3xl border-[3px] border-black dark:border-white shadow-neo dark:shadow-neo-dark">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-min">
          
          {/* TILE 1: CASHFLOW CHART */}
          <div className="lg:col-span-2 lg:row-span-2 bg-white dark:bg-neo-cardDark rounded-2xl neo-card p-4 sm:p-6 flex flex-col justify-between min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div className="min-w-0">
                <h3 className="text-base font-black font-display text-black dark:text-white flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-black dark:bg-neo-yellow inline-block shrink-0"></span>{" "}
                  Grafik Arus Kas
                </h3>
                <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  Pemasukan vs Pengeluaran secara berkala
                </p>
              </div>

              <div className="flex items-center gap-1 bg-neo-cream dark:bg-slate-900 p-1.5 rounded-xl border-2 border-black dark:border-white self-start sm:self-auto shrink-0">
                <button
                  onClick={() => setActiveTimeframe("hari")}
                  id="btn-hari"
                  className={`timeframe-btn px-3 py-1 rounded-lg text-xs font-black transition-all ${
                    activeTimeframe === "hari"
                      ? "bg-neo-yellow text-black border-2 border-black shadow-neo-sm"
                      : "text-black dark:text-white"
                  }`}
                >
                  Hari
                </button>
                <button
                  onClick={() => setActiveTimeframe("minggu")}
                  id="btn-minggu"
                  className={`timeframe-btn px-3 py-1 rounded-lg text-xs font-black transition-all ${
                    activeTimeframe === "minggu"
                      ? "bg-neo-yellow text-black border-2 border-black shadow-neo-sm"
                      : "text-black dark:text-white"
                  }`}
                >
                  Minggu
                </button>
                <button
                  onClick={() => setActiveTimeframe("bulan")}
                  id="btn-bulan"
                  className={`timeframe-btn px-3 py-1 rounded-lg text-xs font-black transition-all ${
                    activeTimeframe === "bulan"
                      ? "bg-neo-yellow text-black border-2 border-black shadow-neo-sm"
                      : "text-black dark:text-white"
                  }`}
                >
                  Bulan
                </button>
              </div>
            </div>

            <div className="relative w-full h-56 sm:h-72 my-2">
              <Bar data={barChartConfig} options={barChartOptions as any} />
            </div>

            <div className="flex items-center justify-center gap-6 pt-3 border-t-2 border-black dark:border-white text-xs font-black">
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-md bg-neo-lime border-2 border-black inline-block"></span>
                <span>Pemasukan</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-md bg-neo-pink border-2 border-black inline-block"></span>
                <span>Pengeluaran</span>
              </div>
            </div>
          </div>

          {/* TILE 2: TOTAL BALANCE & HERO CARD */}
          <div className="lg:col-span-2 lg:row-span-1 bg-neo-yellow text-black rounded-2xl neo-card p-4 sm:p-6 flex flex-col justify-between relative overflow-hidden min-w-0">
            <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
              <span className="text-xs font-black uppercase tracking-wider bg-black text-white px-2.5 py-1 rounded-md border border-black">
                Total Saldo Keuangan
              </span>
              <span
                id="balance-trend-badge"
                className="inline-flex items-center gap-1 text-xs font-black bg-white text-black px-3 py-1 rounded-full border-2 border-black shadow-neo-sm whitespace-nowrap"
              >
                <i
                  className={`ph-bold ${
                    isSurplus ? "ph-trend-up text-emerald-600" : "ph-trend-down text-red-600"
                  }`}
                ></i>{" "}
                <span id="balance-trend-text">{trendText}</span>
              </span>
            </div>
            <div className="min-w-0">
              <h2
                className="money-fluid font-black font-display tracking-tight text-black my-2 break-words"
                id="total-balance-display"
              >
                {formatIDR(netBalance)}
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-4 mt-2 border-t-2 border-black">
              <div className="flex items-center gap-2 sm:gap-3 bg-neo-lime p-2.5 rounded-xl border-2 border-black shadow-neo-sm min-w-0">
                <div className="w-9 h-9 rounded-lg bg-black text-white flex items-center justify-center shrink-0">
                  <i className="ph-bold ph-arrow-down-left text-lg text-neo-lime"></i>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase font-black text-black">Pemasukan</p>
                  <p className="font-black text-black text-xs sm:text-sm truncate" id="total-income-display">
                    {formatIDR(totalIncome)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 bg-neo-pink p-2.5 rounded-xl border-2 border-black shadow-neo-sm min-w-0">
                <div className="w-9 h-9 rounded-lg bg-black text-white flex items-center justify-center shrink-0">
                  <i className="ph-bold ph-arrow-up-right text-lg text-neo-pink"></i>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase font-black text-black">Pengeluaran</p>
                  <p className="font-black text-black text-xs sm:text-sm truncate" id="total-expense-display">
                    {formatIDR(totalExpense)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 3: RECENT TRANSACTIONS FEED */}
          <div className="lg:col-span-2 lg:row-span-2 bg-white dark:bg-neo-cardDark rounded-2xl neo-card p-4 sm:p-6 flex flex-col justify-between min-w-0">
            <div className="min-w-0">
              <div className="flex items-center justify-between mb-4 gap-2 flex-wrap">
                <div className="min-w-0">
                  <h3 className="text-base font-black font-display text-black dark:text-white flex items-center gap-2">
                    <i className="ph-bold ph-clock-counter-clockwise text-xl text-black dark:text-neo-yellow"></i>{" "}
                    Transaksi Terkini
                  </h3>
                  <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                    Catatan aktivitas keuangan terbaru
                  </p>
                </div>

                <div className="flex items-center gap-1 bg-neo-cream dark:bg-slate-900 p-1 rounded-xl border-2 border-black dark:border-white shrink-0">
                  <button
                    onClick={() => setActiveFilter("all")}
                    id="filter-all"
                    className={`filter-btn px-2.5 py-1 rounded-lg text-xs font-black ${
                      activeFilter === "all"
                        ? "bg-neo-yellow text-black border-2 border-black shadow-neo-sm"
                        : "text-black dark:text-white"
                    }`}
                  >
                    Semua
                  </button>
                  <button
                    onClick={() => setActiveFilter("income")}
                    id="filter-income"
                    className={`filter-btn px-2.5 py-1 rounded-lg text-xs font-black ${
                      activeFilter === "income"
                        ? "bg-neo-yellow text-black border-2 border-black shadow-neo-sm"
                        : "text-black dark:text-white"
                    }`}
                  >
                    Masuk
                  </button>
                  <button
                    onClick={() => setActiveFilter("expense")}
                    id="filter-expense"
                    className={`filter-btn px-2.5 py-1 rounded-lg text-xs font-black ${
                      activeFilter === "expense"
                        ? "bg-neo-yellow text-black border-2 border-black shadow-neo-sm"
                        : "text-black dark:text-white"
                    }`}
                  >
                    Keluar
                  </button>
                </div>
              </div>

              <div id="transaction-feed" className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {filteredFeed.length === 0 ? (
                  <div className="text-center py-8 text-black dark:text-white font-bold text-xs bg-neo-cream dark:bg-slate-800 p-4 rounded-xl border-2 border-black dark:border-white">
                    Tidak ada transaksi dalam kategori ini.
                  </div>
                ) : (
                  filteredFeed.slice(0, 8).map((trx, idx) => {
                    const isIncome = trx.type === "income";
                    const iconBg = isIncome ? "bg-neo-lime text-black" : "bg-neo-pink text-black";
                    const amountPrefix = isIncome ? "+" : "-";

                    return (
                      <div
                        key={`${trx.id}-${idx}`}
                        className="flex items-center justify-between gap-2 p-3 rounded-xl bg-neo-cream dark:bg-slate-800 border-2 border-black dark:border-white shadow-neo-sm"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-lg ${iconBg} border border-black flex items-center justify-center font-black shrink-0`}>
                            <i className={`ph-bold ${trx.icon} text-lg`}></i>
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-black text-black dark:text-white truncate">
                              {trx.title}
                            </h4>
                            <p className="text-[10px] font-bold text-slate-600 dark:text-slate-300 truncate">
                              {trx.date} • <span>{trx.category}</span>
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-xs font-black text-black dark:text-white whitespace-nowrap">
                            {amountPrefix} {formatIDR(trx.amount)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <div className="pt-3 border-t-2 border-black dark:border-white text-center mt-3">
              <button
                onClick={() => setActiveTab("transactions")}
                className="text-xs font-black text-black dark:text-neo-yellow underline underline-offset-2 hover:bg-neo-yellow hover:text-black px-3 py-1 rounded-lg transition-all inline-flex items-center gap-1"
              >
                Lihat Semua Transaksi <i className="ph-bold ph-arrow-right"></i>
              </button>
            </div>
          </div>

          {/* TILE 4: CATEGORY BREAKDOWN */}
          <div className="lg:col-span-1 lg:row-span-1 bg-neo-cyan text-black rounded-2xl neo-card p-5 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-black uppercase font-display text-black">
                Kategori Pengeluaran
              </h4>
              <i className="ph-bold ph-chart-pie-slice text-black text-xl"></i>
            </div>

            <div className="relative h-28 my-1 flex items-center justify-center">
              <Doughnut data={doughnutChartConfig} options={doughnutChartOptions as any} />
            </div>

            <div id="category-legend" className="grid grid-cols-3 gap-1 text-center text-[9px] font-black text-black mt-2">
              {categoryData.labels.slice(0, 3).map((l, idx) => (
                <div
                  key={idx}
                  className="bg-white px-1 py-0.5 rounded border border-black truncate"
                  title={l}
                >
                  {l}
                </div>
              ))}
            </div>
          </div>

          {/* TILE 5: QUICK STATS */}
          <div className="lg:col-span-1 lg:row-span-1 bg-neo-purple text-black rounded-2xl neo-card p-5 flex flex-col justify-between min-w-0">
            <h4 className="text-xs font-black uppercase font-display text-black mb-2">
              Rata-rata Harian
            </h4>

            <div className="space-y-2.5 my-auto">
              <div className="flex items-center gap-2.5 bg-white p-2 rounded-xl border-2 border-black shadow-neo-sm min-w-0">
                <div className="w-7 h-7 rounded-lg bg-neo-lime text-black border border-black flex items-center justify-center shrink-0 font-bold">
                  <i className="ph-bold ph-arrow-down-left text-sm"></i>
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase text-slate-700">Rata Masuk</p>
                  <p className="font-black text-black text-xs truncate" id="avg-income">
                    {formatIDR(avgIncome)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-white p-2 rounded-xl border-2 border-black shadow-neo-sm min-w-0">
                <div className="w-7 h-7 rounded-lg bg-neo-pink text-black border border-black flex items-center justify-center shrink-0 font-bold">
                  <i className="ph-bold ph-arrow-up-right text-sm"></i>
                </div>
                <div className="min-w-0">
                  <p className="text-[9px] font-black uppercase text-slate-700">Rata Keluar</p>
                  <p className="font-black text-black text-xs truncate" id="avg-expense">
                    {formatIDR(avgExpense)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* TILE 6: SAVINGS RATIO */}
          <div className="lg:col-span-2 lg:row-span-1 bg-neo-lime text-black rounded-2xl neo-card p-4 sm:p-6 flex flex-col justify-between min-w-0">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-black text-white flex items-center justify-center border-2 border-black shrink-0">
                  <i className="ph-bold ph-shield-check text-xl text-neo-lime"></i>
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-black font-display text-black">Kesehatan Keuangan</h4>
                  <p className="text-xs font-bold text-black" id="savings-health-desc">
                    {savingsHealth.description}
                  </p>
                </div>
              </div>
              <span
                className="text-xs font-black bg-white text-black px-3 py-1 rounded-full border-2 border-black shadow-neo-sm shrink-0"
                id="savings-health-badge"
              >
                {savingsHealth.status}
              </span>
            </div>

            <div className="mt-3">
              <div className="flex justify-between text-xs font-black text-black mb-1 gap-2">
                <span id="savings-expense-label">Pengeluaran ({savingsHealth.expensePct}%)</span>
                <span id="savings-saved-label">Investasi & Tabungan ({savingsHealth.savedPct}%)</span>
              </div>
              <div className="w-full h-4 bg-white rounded-full border-2 border-black overflow-hidden flex p-0.5">
                <div
                  id="savings-bar-expense"
                  className="h-full bg-neo-pink rounded-l-full border-r-2 border-black"
                  style={{ width: `${savingsHealth.expensePct}%` }}
                ></div>
                <div
                  id="savings-bar-saved"
                  className="h-full bg-neo-yellow rounded-r-full"
                  style={{ width: `${savingsHealth.savedPct}%` }}
                ></div>
              </div>
            </div>
          </div>

        </div>
      </main>
    </div>
  );
};
