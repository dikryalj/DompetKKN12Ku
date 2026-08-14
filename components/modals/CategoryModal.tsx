"use client";

import React, { useEffect, useState } from "react";
import { Category } from "@/types";

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCategory: Category | null;
  onSubmit: (name: string, type: Category['type'], icon: string, color?: string) => Promise<void>;
}

const AVAILABLE_ICONS = [
  { icon: 'ph-hamburger',         label: 'Makanan' },
  { icon: 'ph-coffee',            label: 'Kopi' },
  { icon: 'ph-fork-knife',        label: 'Restoran' },
  { icon: 'ph-shopping-bag',      label: 'Belanja' },
  { icon: 'ph-shopping-cart',     label: 'Keranjang' },
  { icon: 'ph-lightning',         label: 'Listrik' },
  { icon: 'ph-drop',              label: 'Air' },
  { icon: 'ph-wifi-high',         label: 'Internet' },
  { icon: 'ph-phone',             label: 'Telepon' },
  { icon: 'ph-gas-pump',          label: 'BBM' },
  { icon: 'ph-car',               label: 'Kendaraan' },
  { icon: 'ph-bus',               label: 'Transportasi' },
  { icon: 'ph-airplane',          label: 'Pesawat' },
  { icon: 'ph-train',             label: 'Kereta' },
  { icon: 'ph-monitor-play',      label: 'Streaming' },
  { icon: 'ph-game-controller',   label: 'Game' },
  { icon: 'ph-ticket',            label: 'Tiket' },
  { icon: 'ph-music-notes',       label: 'Musik' },
  { icon: 'ph-first-aid',         label: 'Kesehatan' },
  { icon: 'ph-pill',              label: 'Obat' },
  { icon: 'ph-heart',             label: 'Kesehatan' },
  { icon: 'ph-graduation-cap',    label: 'Pendidikan' },
  { icon: 'ph-book-open',         label: 'Buku' },
  { icon: 'ph-briefcase',         label: 'Kerja' },
  { icon: 'ph-paint-brush',       label: 'Freelance' },
  { icon: 'ph-chart-line-up',     label: 'Investasi' },
  { icon: 'ph-bank',              label: 'Bank' },
  { icon: 'ph-piggy-bank',        label: 'Tabungan' },
  { icon: 'ph-hand-coins',        label: 'Transfer' },
  { icon: 'ph-gift',              label: 'Hadiah' },
  { icon: 'ph-house',             label: 'Rumah' },
  { icon: 'ph-couch',             label: 'Perabot' },
  { icon: 'ph-t-shirt',           label: 'Pakaian' },
  { icon: 'ph-sneaker',           label: 'Sepatu' },
  { icon: 'ph-paw-print',         label: 'Hewan' },
  { icon: 'ph-leaf',              label: 'Alam' },
  { icon: 'ph-recycle',           label: 'Lingkungan' },
  { icon: 'ph-star',              label: 'Premium' },
  { icon: 'ph-dots-three-circle', label: 'Lainnya' },
  { icon: 'ph-tag',               label: 'Tag' },
];

const PRESET_COLORS = [
  '#FFE600', '#FF66C4', '#B0FF00', '#70EEFF',
  '#D8B4FE', '#FF6B35', '#FFA500', '#00CED1',
  '#98FB98', '#DDA0DD', '#F08080', '#87CEEB',
];

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  editingCategory,
  onSubmit,
}) => {
  const [name, setName]       = useState('');
  const [type, setType]       = useState<Category['type']>('expense');
  const [icon, setIcon]       = useState('ph-tag');
  const [color, setColor]     = useState('#FFE600');
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState('');

  useEffect(() => {
    if (editingCategory) {
      setName(editingCategory.name);
      setType(editingCategory.type);
      setIcon(editingCategory.icon);
      setColor(editingCategory.color || '#FFE600');
    } else {
      setName('');
      setType('expense');
      setIcon('ph-tag');
      setColor('#FFE600');
    }
    setError('');
    setSaving(false);
  }, [editingCategory, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Nama kategori tidak boleh kosong.'); return; }
    if (name.trim().length < 2) { setError('Nama minimal 2 karakter.'); return; }
    setError('');
    setSaving(true);
    try {
      await onSubmit(name.trim(), type, icon, color);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="category-modal"
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto p-5 sm:p-6 border-[3px] border-black dark:border-white shadow-neo-lg">
        
        {/* Header */}
        <div className="flex items-center justify-between mb-5 bg-neo-yellow p-3 rounded-2xl border-2 border-black gap-2">
          <h3 className="text-base sm:text-lg font-black font-display text-black" id="category-modal-title">
            {editingCategory ? 'Ubah Kategori' : 'Tambah Kategori Baru'}
          </h3>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-black text-white hover:bg-neo-pink hover:text-black flex items-center justify-center border-2 border-black font-black shrink-0"
          >
            <i className="ph-bold ph-x text-lg"></i>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* Preview */}
          <div className="flex items-center justify-center gap-4 p-4 bg-neo-cream dark:bg-slate-800 rounded-2xl border-2 border-black">
            <div
              className="w-14 h-14 rounded-2xl border-2 border-black flex items-center justify-center shadow-neo-sm text-black"
              style={{ backgroundColor: color }}
            >
              <i className={`ph-bold ${icon} text-3xl`}></i>
            </div>
            <div>
              <p className="font-black text-base text-black dark:text-white">{name || 'Nama Kategori'}</p>
              <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
                {type === 'expense' ? 'Pengeluaran' : type === 'income' ? 'Pemasukan' : 'Keduanya'}
              </p>
            </div>
          </div>

          {/* Name */}
          <div>
            <label htmlFor="cat-name" className="block text-xs font-black uppercase text-black dark:text-white mb-1.5">
              Nama Kategori
            </label>
            <input
              id="cat-name"
              type="text"
              required
              maxLength={30}
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Contoh: Transportasi Online"
              className="w-full px-3.5 py-2.5 rounded-xl neo-input text-xs font-bold text-black dark:text-white"
            />
          </div>

          {/* Type */}
          <div>
            <label className="block text-xs font-black uppercase text-black dark:text-white mb-1.5">
              Tipe Kategori
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(['expense', 'income', 'both'] as Category['type'][]).map(t => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`py-2 px-2 rounded-xl border-2 border-black text-xs font-black flex items-center justify-center gap-1.5 transition-all neo-btn
                    ${type === t
                      ? t === 'expense' ? 'bg-neo-pink text-black' : t === 'income' ? 'bg-neo-lime text-black' : 'bg-neo-cyan text-black'
                      : 'bg-white dark:bg-slate-700 text-black dark:text-white'
                    }`}
                >
                  <i className={`ph-bold ${t === 'expense' ? 'ph-arrow-up-right' : t === 'income' ? 'ph-arrow-down-left' : 'ph-arrows-left-right'} text-sm`}></i>
                  {t === 'expense' ? 'Keluar' : t === 'income' ? 'Masuk' : 'Keduanya'}
                </button>
              ))}
            </div>
          </div>

          {/* Color picker */}
          <div>
            <label className="block text-xs font-black uppercase text-black dark:text-white mb-1.5">
              Warna Ikon
            </label>
            <div className="flex flex-wrap gap-2">
              {PRESET_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  title={c}
                  className={`w-7 h-7 rounded-lg border-2 transition-transform ${color === c ? 'border-black scale-125 shadow-neo-sm' : 'border-transparent hover:scale-110'}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          {/* Icon picker */}
          <div>
            <label className="block text-xs font-black uppercase text-black dark:text-white mb-1.5">
              Pilih Ikon
            </label>
            <div className="grid grid-cols-8 gap-1.5 max-h-40 overflow-y-auto pr-1 bg-neo-cream dark:bg-slate-800 p-2 rounded-xl border-2 border-black">
              {AVAILABLE_ICONS.map(({ icon: ic, label }) => (
                <button
                  key={ic}
                  type="button"
                  title={label}
                  onClick={() => setIcon(ic)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center border-2 transition-all text-black ${
                    icon === ic
                      ? 'border-black shadow-neo-sm scale-110'
                      : 'border-transparent bg-white dark:bg-slate-700 hover:border-black hover:scale-105'
                  }`}
                  style={{ backgroundColor: icon === ic ? color : undefined }}
                >
                  <i className={`ph-bold ${ic} text-lg`}></i>
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="p-3 bg-neo-pink text-black rounded-xl border-2 border-black text-xs font-black flex items-center gap-2">
              <i className="ph-bold ph-warning-circle text-base"></i>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={saving}
            className="w-full py-3.5 rounded-xl bg-neo-lime text-black font-black text-xs neo-btn flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {saving
              ? <><i className="ph-bold ph-spinner-gap animate-spin text-base"></i> Menyimpan...</>
              : <><i className="ph-bold ph-floppy-disk text-base"></i> {editingCategory ? 'Simpan Perubahan' : 'Tambah Kategori'}</>
            }
          </button>
        </form>
      </div>
    </div>
  );
};
