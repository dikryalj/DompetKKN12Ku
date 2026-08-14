import { DateRange, ExportPeriod, Transaction } from "@/types";
import { formatIDR, formatReportDate } from "./calculations";

/** Legacy helper — convert old ExportPeriod string to a human label */
const periodLabel = (period: ExportPeriod): string => {
  const map: Record<ExportPeriod, string> = {
    hari: 'Harian',
    minggu: 'Mingguan',
    bulan: 'Bulanan',
    semua: 'Semua Waktu',
  };
  return map[period] ?? period;
};

/** Build filename suffix: prefer DateRange, fallback to period label */
const buildFileSuffix = (rangeOrPeriod: DateRange | ExportPeriod): string => {
  if (typeof rangeOrPeriod === 'string') return rangeOrPeriod.toUpperCase();
  return `${rangeOrPeriod.startDate}_${rangeOrPeriod.endDate}`;
};

/** Build period label for report header */
const buildPeriodLabel = (rangeOrPeriod: DateRange | ExportPeriod): string => {
  if (typeof rangeOrPeriod === 'string') return periodLabel(rangeOrPeriod);
  return rangeOrPeriod.label;
};

export const downloadExcel = async (
  transactions: Transaction[],
  rangeOrPeriod: DateRange | ExportPeriod = 'bulan'
): Promise<boolean> => {
  if (!transactions.length) return false;

  const XLSX = await import('xlsx');

  const dataToExport = transactions.map((t) => ({
    Tanggal: formatReportDate(t),
    Deskripsi: t.title,
    Kategori: t.category,
    Tipe: t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
    'Jumlah (Rp)': t.amount,
    Catatan: t.note || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(dataToExport);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan Keuangan");
  XLSX.writeFile(workbook, `DompetKKN12Ku_${buildFileSuffix(rangeOrPeriod)}.xlsx`);
  return true;
};

export const downloadPDF = async (
  transactions: Transaction[],
  rangeOrPeriod: DateRange | ExportPeriod = 'bulan'
): Promise<boolean> => {
  if (!transactions.length) return false;

  const { default: jsPDF } = await import('jspdf');
  const { default: autoTable } = await import('jspdf-autotable');

  const doc = new jsPDF();
  const label = buildPeriodLabel(rangeOrPeriod);

  // Header bar
  doc.setFillColor(255, 230, 0);
  doc.rect(0, 0, 210, 32, 'F');

  doc.setFont("helvetica", "bold");
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(16);
  doc.text("DompetKKN12Ku — Laporan Keuangan", 14, 14);

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Periode: ${label}`, 14, 22);
  doc.text(`Dicetak: ${new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' })}`, 14, 28);

  // Summary row
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((a, t) => a + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((a, t) => a + t.amount, 0);

  doc.setFillColor(240, 255, 200);
  doc.rect(14, 35, 182, 16, 'F');
  doc.setDrawColor(0);
  doc.rect(14, 35, 182, 16);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.text(`Pemasukan: ${formatIDR(totalIncome)}`, 18, 42);
  doc.text(`Pengeluaran: ${formatIDR(totalExpense)}`, 80, 42);
  doc.text(`Saldo: ${formatIDR(totalIncome - totalExpense)}`, 150, 42);
  doc.text(`Total Transaksi: ${transactions.length}`, 18, 49);

  const tableRows = transactions.map((t) => [
    formatReportDate(t),
    t.title,
    t.category,
    t.type === 'income' ? 'Pemasukan' : 'Pengeluaran',
    formatIDR(t.amount),
  ]);

  autoTable(doc, {
    head: [['Tanggal', 'Deskripsi', 'Kategori', 'Tipe', 'Jumlah']],
    body: tableRows,
    startY: 55,
    headStyles: { fillColor: [0, 0, 0], textColor: [255, 255, 255], fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [250, 247, 240] },
    styles: { fontSize: 7.5 },
    columnStyles: {
      0: { cellWidth: 42 },
      4: { halign: 'right' },
    },
  });

  doc.save(`DompetKKN12Ku_${buildFileSuffix(rangeOrPeriod)}.pdf`);
  return true;
};
