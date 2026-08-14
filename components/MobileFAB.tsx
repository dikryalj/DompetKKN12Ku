"use client";

import React from "react";

interface MobileFABProps {
  onClick: () => void;
}

export const MobileFAB: React.FC<MobileFABProps> = ({ onClick }) => {
  return (
    <button
      onClick={onClick}
      className="lg:hidden fixed bottom-5 right-5 z-40 w-14 h-14 rounded-2xl bg-neo-pink text-black border-[3px] border-black shadow-neo-lg neo-btn flex items-center justify-center"
      title="Tambah Transaksi"
    >
      <i className="ph-bold ph-plus text-2xl"></i>
    </button>
  );
};
