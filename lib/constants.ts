import { Budget, Category, Transaction } from "@/types";

export const categoryIcons: Record<string, string> = {
  Makanan: 'ph-hamburger',
  Gaji: 'ph-briefcase',
  Tagihan: 'ph-lightning',
  Transport: 'ph-gas-pump',
  Sampingan: 'ph-paint-brush',
  Hiburan: 'ph-monitor-play',
  Belanja: 'ph-shopping-bag',
  Kesehatan: 'ph-first-aid',
  Pendidikan: 'ph-graduation-cap',
  Investasi: 'ph-chart-line-up',
  Lainnya: 'ph-dots-three-circle',
};


export const categoryColors = [
  '#FFE600',
  '#FF66C4',
  '#B0FF00',
  '#70EEFF',
  '#D8B4FE',
  '#FF6B35',
];

export const categoryOptionsByType = {
  expense: ['Makanan', 'Tagihan', 'Transport', 'Hiburan', 'Belanja', 'Kesehatan', 'Pendidikan', 'Lainnya'],
  income: ['Gaji', 'Sampingan', 'Investasi', 'Lainnya'],
};

export const defaultCategories: Category[] = [
  { id: 1,  name: 'Makanan',    type: 'expense', icon: 'ph-hamburger' },
  { id: 2,  name: 'Tagihan',    type: 'expense', icon: 'ph-lightning' },
  { id: 3,  name: 'Transport',  type: 'expense', icon: 'ph-gas-pump' },
  { id: 4,  name: 'Hiburan',    type: 'expense', icon: 'ph-monitor-play' },
  { id: 5,  name: 'Belanja',    type: 'expense', icon: 'ph-shopping-bag' },
  { id: 6,  name: 'Kesehatan',  type: 'expense', icon: 'ph-first-aid' },
  { id: 7,  name: 'Pendidikan', type: 'expense', icon: 'ph-graduation-cap' },
  { id: 8,  name: 'Gaji',       type: 'income',  icon: 'ph-briefcase' },
  { id: 9,  name: 'Sampingan',  type: 'income',  icon: 'ph-paint-brush' },
  { id: 10, name: 'Investasi',  type: 'income',  icon: 'ph-chart-line-up' },
  { id: 11, name: 'Lainnya',    type: 'both',    icon: 'ph-dots-three-circle' },
];

export const defaultBudgets: Budget[] = [
  { id: 1, category: 'Makanan', limit: 1500000 },
  { id: 2, category: 'Tagihan', limit: 1000000 },
  { id: 3, category: 'Transport', limit: 500000 },
  { id: 4, category: 'Hiburan', limit: 300000 },
];

export const defaultTransactions: Transaction[] = [
  { id: 1, title: 'Makan Siang Nasi Padang', category: 'Makanan', type: 'expense', amount: 35000, date: 'Hari ini, 12:30', icon: 'ph-hamburger', note: '' },
  { id: 2, title: 'Gaji Bulanan Utama', category: 'Gaji', type: 'income', amount: 18500000, date: 'Kemarin, 09:00', icon: 'ph-briefcase', note: '' },
  { id: 3, title: 'Kopi Susu Espresso', category: 'Makanan', type: 'expense', amount: 28000, date: 'Kemarin, 15:45', icon: 'ph-coffee', note: '' },
  { id: 4, title: 'Token Listrik & Air', category: 'Tagihan', type: 'expense', amount: 350000, date: '12 Agt', icon: 'ph-lightning', note: '' },
  { id: 5, title: 'Freelance Mobile App Design', category: 'Sampingan', type: 'income', amount: 6000000, date: '10 Agt', icon: 'ph-paint-brush', note: '' },
  { id: 6, title: 'Langganan Streaming Movie', category: 'Hiburan', type: 'expense', amount: 150000, date: '08 Agt', icon: 'ph-monitor-play', note: '' },
  { id: 7, title: 'Bensin & Tol', category: 'Transport', type: 'expense', amount: 120000, date: '05 Agt', icon: 'ph-gas-pump', note: '' },
];

export const chartDataSets = {
  hari: {
    labels: ['06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
    income: [0, 6, 0, 0, 0, 0],
    expense: [0.015, 0.025, 0.045, 0.028, 0.085, 0.03],
  },
  minggu: {
    labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
    income: [18.5, 0, 6, 0, 0, 0, 0],
    expense: [0.45, 1.2, 0.35, 0.6, 2.0, 1.5, 0.8],
  },
  bulan: {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt'],
    income: [16, 18, 17.5, 19, 21, 20, 22, 24.5],
    expense: [5.2, 4.8, 6.1, 5.4, 7.2, 5.8, 6.4, 6.05],
  },
};
