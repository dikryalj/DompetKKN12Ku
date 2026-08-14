import { DateRange, ExportPreset, Timeframe, Transaction } from "@/types";

export const formatIDR = (number: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(number);
};

export const escapeHtml = (str: string): string => {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export const getTransactionDateObj = (t: Transaction): Date => {
  if (t.transaction_date) return new Date(t.transaction_date);
  if (t.created_at) return new Date(t.created_at);
  if (t.date) {
    const raw = t.date;
    const now = new Date();
    if (raw.includes("Hari ini")) return now;
    if (raw.includes("Kemarin")) {
      const yesterday = new Date();
      yesterday.setDate(now.getDate() - 1);
      return yesterday;
    }
    const currentYear = now.getFullYear();
    const parsed = Date.parse(`${raw} ${currentYear}`);
    if (!isNaN(parsed)) return new Date(parsed);
  }
  return new Date();
};

export const formatReportDate = (t: Transaction): string => {
  const dateObj = getTransactionDateObj(t);
  let timeStr = "";

  if (t.date) {
    const matchTime = t.date.match(/\d{1,2}:\d{2}/);
    if (matchTime) timeStr = matchTime[0];
  }

  const dayName = new Intl.DateTimeFormat("id-ID", { weekday: "long" }).format(dateObj);
  const dayNum = new Intl.DateTimeFormat("id-ID", { day: "2-digit" }).format(dateObj);
  const monthName = new Intl.DateTimeFormat("id-ID", { month: "short" }).format(dateObj);
  const yearNum = new Intl.DateTimeFormat("id-ID", { year: "numeric" }).format(dateObj);

  if (!timeStr) {
    timeStr = new Intl.DateTimeFormat("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    })
      .format(dateObj)
      .replace(".", ":");
  }

  return `${dayName}, ${dayNum} ${monthName} ${yearNum} ${timeStr}`;
};

export const getDynamicChartData = (
  timeframe: Timeframe,
  transactions: Transaction[]
) => {
  if (timeframe === "hari") {
    const labels = ["06:00", "09:00", "12:00", "15:00", "18:00", "21:00"];
    const income = [0, 0, 0, 0, 0, 0];
    const expense = [0, 0, 0, 0, 0, 0];

    transactions.forEach((t) => {
      const date = getTransactionDateObj(t);
      const hour = date.getHours();
      let slotIndex = 0;
      if (hour < 8) slotIndex = 0;
      else if (hour < 11) slotIndex = 1;
      else if (hour < 14) slotIndex = 2;
      else if (hour < 17) slotIndex = 3;
      else if (hour < 20) slotIndex = 4;
      else slotIndex = 5;

      const valInMillions = Number(t.amount) / 1000000;
      if (t.type === "income") {
        income[slotIndex] += valInMillions;
      } else {
        expense[slotIndex] += valInMillions;
      }
    });

    return { labels, income, expense };
  }

  if (timeframe === "minggu") {
    const labels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
    const income = [0, 0, 0, 0, 0, 0, 0];
    const expense = [0, 0, 0, 0, 0, 0, 0];
    const dayMap: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 0: 6 };

    transactions.forEach((t) => {
      const date = getTransactionDateObj(t);
      const dayIndex = dayMap[date.getDay()] ?? 0;
      const valInMillions = Number(t.amount) / 1000000;

      if (t.type === "income") {
        income[dayIndex] += valInMillions;
      } else {
        expense[dayIndex] += valInMillions;
      }
    });

    return { labels, income, expense };
  }

  // Monthly ('bulan')
  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
  const currentMonthIndex = new Date().getMonth();
  const monthsToShow = Math.max(7, currentMonthIndex);
  const labels = monthLabels.slice(0, monthsToShow + 1);
  const income = new Array(labels.length).fill(0);
  const expense = new Array(labels.length).fill(0);

  transactions.forEach((t) => {
    const date = getTransactionDateObj(t);
    const m = date.getMonth();
    if (m < labels.length) {
      const valInMillions = Number(t.amount) / 1000000;
      if (t.type === "income") {
        income[m] += valInMillions;
      } else {
        expense[m] += valInMillions;
      }
    }
  });

  return { labels, income, expense };
};

export const calculateTotals = (transactions: Transaction[]) => {
  const totalIncome = transactions
    .filter((t) => t.type === 'income')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const totalExpense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((acc, t) => acc + Number(t.amount), 0);

  const netBalance = totalIncome - totalExpense;

  return { totalIncome, totalExpense, netBalance };
};

export const calculateDailyAverages = (transactions: Transaction[]) => {
  const { totalIncome, totalExpense } = calculateTotals(transactions);
  const incomeCount = transactions.filter((t) => t.type === 'income').length || 1;
  const expenseCount = transactions.filter((t) => t.type === 'expense').length || 1;

  const avgIncome = Math.round(totalIncome / incomeCount);
  const avgExpense = Math.round(totalExpense / expenseCount);

  return { avgIncome, avgExpense };
};

export const calculateSavingsHealth = (transactions: Transaction[]) => {
  const { totalIncome, totalExpense } = calculateTotals(transactions);

  if (totalIncome <= 0) {
    return {
      status: '-',
      description: 'Rasio Tabungan: Belum ada pemasukan tercatat',
      expensePct: 0,
      savedPct: 100,
    };
  }

  const expensePct = Math.min(100, Math.round((totalExpense / totalIncome) * 100));
  const savedPct = 100 - expensePct;
  let status = 'Sangat Baik';

  if (expensePct >= 90) status = 'Kritis';
  else if (expensePct >= 70) status = 'Waspada';
  else if (expensePct >= 40) status = 'Cukup Baik';

  return {
    status,
    description: `Rasio Tabungan: ${status} (${savedPct}% dari pendapatan tersimpan)`,
    expensePct,
    savedPct,
  };
};

export const getCategoryBreakdown = (transactions: Transaction[]) => {
  const totals: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      totals[t.category] = (totals[t.category] || 0) + Number(t.amount);
    });

  const entries = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const top = entries.slice(0, 4);
  const otherSum = entries.slice(4).reduce((acc, [, v]) => acc + v, 0);
  if (otherSum > 0) top.push(['Lainnya', otherSum]);

  const labels = top.length ? top.map(([k]) => k) : ['Belum ada data'];
  const data = top.length ? top.map(([, v]) => v) : [1];

  return { labels, data };
};

// ─── Date Range Utilities ───────────────────────────────────────────────────

/** Format Date to 'YYYY-MM-DD' in WIB (UTC+7) local time */
export const toLocalDateStr = (d: Date): string => {
  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
};

/** Parse 'YYYY-MM-DD' to start-of-day UTC timestamp in WIB */
export const toStartOfDayUTC = (dateStr: string): string => {
  // dateStr is WIB date, midnight WIB = UTC-7h
  return `${dateStr}T17:00:00.000Z`; // 00:00 WIB = 17:00 UTC previous day... use 00:00 WIB → 17:00 UTC day before
};

// Actually simpler: just pass ISO strings that Supabase can compare
export const dateRangeToISO = (dateStr: string, isEnd = false): string => {
  if (isEnd) {
    return `${dateStr}T16:59:59.999Z`; // 23:59:59 WIB = 16:59:59 UTC
  }
  const d = new Date(dateStr);
  d.setUTCHours(0 - 7, 0, 0, 0); // midnight WIB → UTC
  // Simpler: just use the date boundary directly
  return `${dateStr}T17:00:00.000Z`; // this is next calc — override below
};

/** Proper WIB-aware ISO conversion for Supabase queries */
export const wibDateToUTCRange = (startDateStr: string, endDateStr: string) => {
  // WIB = UTC+7, so midnight WIB = 17:00 previous day UTC
  // Start: startDate 00:00 WIB = (startDate - 1) 17:00:00 UTC
  const startD = new Date(`${startDateStr}T00:00:00+07:00`);
  const endD = new Date(`${endDateStr}T23:59:59+07:00`);
  return {
    startISO: startD.toISOString(),
    endISO: endD.toISOString(),
  };
};

/** Get DateRange object for a given preset */
export const getPresetDateRange = (preset: ExportPreset): DateRange => {
  const now = new Date();
  const todayStr = toLocalDateStr(now);

  const BULAN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

  if (preset === 'hari_ini') {
    return {
      startDate: todayStr,
      endDate: todayStr,
      label: `Hari Ini (${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})`,
    };
  }

  if (preset === 'minggu_ini') {
    const day = now.getDay(); // 0=Sun
    const diffToMon = (day === 0 ? -6 : 1 - day);
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMon);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    return {
      startDate: toLocalDateStr(monday),
      endDate: toLocalDateStr(sunday),
      label: `Minggu Ini (${monday.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })} – ${sunday.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })})`,
    };
  }

  if (preset === 'bulan_ini') {
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
    return {
      startDate: toLocalDateStr(firstDay),
      endDate: toLocalDateStr(lastDay),
      label: `Bulan Ini (${BULAN_ID[now.getMonth()]} ${now.getFullYear()})`,
    };
  }

  if (preset === 'bulan_lalu') {
    const lastMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const firstDay = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth(), 1);
    const lastDay = new Date(lastMonthDate.getFullYear(), lastMonthDate.getMonth() + 1, 0);
    return {
      startDate: toLocalDateStr(firstDay),
      endDate: toLocalDateStr(lastDay),
      label: `Bulan Lalu (${BULAN_ID[lastMonthDate.getMonth()]} ${lastMonthDate.getFullYear()})`,
    };
  }

  // 'kustom' — caller sets startDate/endDate manually
  return {
    startDate: todayStr,
    endDate: todayStr,
    label: 'Kustom',
  };
};

/** Filter transactions array by date range (used as offline/local fallback) */
export const filterTransactionsByDateRange = (
  transactions: Transaction[],
  startDate: string,
  endDate: string
): Transaction[] => {
  const start = new Date(`${startDate}T00:00:00+07:00`).getTime();
  const end = new Date(`${endDate}T23:59:59+07:00`).getTime();

  return transactions.filter((t) => {
    const d = getTransactionDateObj(t).getTime();
    return d >= start && d <= end;
  });
};
