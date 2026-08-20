import React from 'react';

interface DevieGuidanceBarProps {
  message?: string;
}

export const DevieGuidanceBar: React.FC<DevieGuidanceBarProps> = ({
  message = 'Bạn hãy thực hiện đầy đủ các bước theo hướng dẫn nhé!'
}) => {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-4 py-2">
      {/* Devie Icon */}
      <div className="relative shrink-0 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-brand-50 dark:bg-brand-950/60 border border-brand-200 dark:border-brand-800/80 flex items-center justify-center shadow-sm">
        <img
          src="/devie_head.svg"
          alt="Devie Assistant"
          className="w-7 h-7 sm:w-8 sm:h-8 object-contain"
        />
        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white dark:border-slate-900 rounded-full" />
      </div>

      {/* Speech Bubble Card */}
      <div className="relative flex-1 max-w-2xl px-5 py-3 rounded-2xl bg-white dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700/80 shadow-sm text-slate-700 dark:text-slate-200 text-sm sm:text-base font-medium flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-brand-600 dark:text-brand-400 font-semibold">Devie:</span>
          <span>{message}</span>
        </div>
        <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:inline-block">💡 3 bước</span>
      </div>
    </div>
  );
};
