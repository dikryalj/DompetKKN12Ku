export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: number;
  title: string;
  category: string;
  type: TransactionType;
  amount: number;
  date: string;
  icon: string;
  note?: string;
  transaction_date?: string;
  created_at?: string;
}

export interface Budget {
  id?: number;
  category: string;
  limit: number;
  created_at?: string;
}

export interface Category {
  id?: number;
  name: string;
  type: 'income' | 'expense' | 'both';
  icon: string;
  color?: string;
  created_at?: string;
}

export interface DateRange {
  startDate: string;
  endDate: string;
  label: string;
}

export type ExportPreset = 'hari_ini' | 'minggu_ini' | 'bulan_ini' | 'bulan_lalu' | 'kustom';
export type Timeframe = 'hari' | 'minggu' | 'bulan';
export type ExportPeriod = 'hari' | 'minggu' | 'bulan' | 'semua';
export type ExportFormat = 'excel' | 'pdf';
export type ActiveTab = 'dashboard' | 'transactions' | 'reports' | 'budget' | 'categories';
export type SortOption = 'newest' | 'oldest' | 'highest' | 'lowest';
export type TransactionFilter = 'all' | 'income' | 'expense';
