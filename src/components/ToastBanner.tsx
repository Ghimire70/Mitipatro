import React, { useEffect, useState } from 'react';

interface ToastBannerProps {
  message: string;
  visible: boolean;
  onClose?: () => void;
  pulse?: boolean;
}

export const ToastBanner: React.FC<ToastBannerProps> = ({
  message,
  visible,
  onClose,
  pulse = false,
}) => {
  const [timer, setTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!visible) return;
    if (timer) clearTimeout(timer);
    const id = setTimeout(() => {
      onClose?.();
    }, 2400);
    setTimer(id);
    return () => clearTimeout(id);
  }, [visible, timer, onClose]);

  if (!visible) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50"
    >
      <div className={`flex items-center gap-3 rounded-xl border border-[#A52D25]/30 bg-[#FFFFFF]/95 backdrop-blur-sm px-5 py-3.5 shadow-xl shadow-[#A52D25]/10 text-sm font-medium text-[#241D1B] transition-opacity ${pulse ? 'animate-pulse' : ''}`}>
        <span className="h-5 w-5 rounded-full bg-[#A52D25] text-white flex items-center justify-center text-[10px] font-bold">
          !
        </span>
        <span>{message}</span>
        <button
          type="button"
          onClick={onClose}
          className="ml-3 shrink-0 rounded-md p-1 text-[#82756F] hover:bg-[#F8F3ED] hover:text-[#241D1B] focus:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#C23A30]"
          aria-label="Dismiss"
        >
          <span className="sr-only">Dismiss</span>
          <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
};
