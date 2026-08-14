"use client";

import React from "react";

interface ToastNotificationProps {
  message: string;
  show: boolean;
}

export const ToastNotification: React.FC<ToastNotificationProps> = ({ message, show }) => {
  return (
    <div
      id="toast-notification"
      className={`fixed bottom-5 left-4 right-4 sm:left-auto sm:right-5 z-50 transform transition-all duration-200 pointer-events-none flex justify-center sm:justify-end ${
        show ? "translate-y-0 opacity-100" : "translate-y-24 opacity-0"
      }`}
    >
      <div className="bg-neo-yellow text-black px-4 py-3 rounded-2xl border-[3px] border-black shadow-neo-lg flex items-center gap-3 text-xs font-black max-w-full">
        <i className="ph-bold ph-check-circle text-black text-xl shrink-0"></i>
        <span id="toast-message" className="truncate">
          {message}
        </span>
      </div>
    </div>
  );
};
