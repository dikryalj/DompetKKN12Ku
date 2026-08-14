"use client";

import React from "react";

interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  onConfirm: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      id="confirm-modal"
      className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60] flex items-center justify-center p-4 transition-opacity duration-200"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-neo-cardDark rounded-3xl max-w-sm w-full p-5 sm:p-6 border-[3px] border-black dark:border-white shadow-neo-lg dark:shadow-neo-dark transform transition-transform duration-200">
        <div className="w-12 h-12 rounded-xl bg-neo-pink border-2 border-black flex items-center justify-center mb-3">
          <i className="ph-bold ph-warning text-2xl text-black"></i>
        </div>
        <h3 className="text-base font-black font-display text-black dark:text-white mb-1" id="confirm-modal-title">
          {title}
        </h3>
        <p className="text-xs font-bold text-slate-600 dark:text-slate-300 mb-5" id="confirm-modal-desc">
          {description}
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl bg-white dark:bg-slate-800 text-black dark:text-white border-2 border-black dark:border-white neo-btn text-xs font-black"
          >
            Batal
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className="flex-1 py-2.5 rounded-xl bg-neo-pink text-black border-2 border-black neo-btn text-xs font-black"
          >
            Hapus
          </button>
        </div>
      </div>
    </div>
  );
};
