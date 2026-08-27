import React from 'react';

interface DevieGuidanceBarProps {
  message?: string;
}

export const DevieGuidanceBar: React.FC<DevieGuidanceBarProps> = ({
  message = 'Chào bạn! Hãy thực hiện đầy đủ các bước theo hướng dẫn nhé!'
}) => {
  return (
    <div className="flex items-center justify-center gap-4 sm:gap-6 py-2 my-2">
      {/* Devie Character - Standalone, Extra Large (x1.5) & Unboxed */}
      <div className="relative shrink-0 flex items-center justify-center">
        <img
          src="/Devie_Guide.png"
          alt="Devie AI Guide"
          className="w-24 h-24 sm:w-28 sm:h-28 md:w-32 md:h-32 lg:w-36 lg:h-36 object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300 pointer-events-none"
        />
      </div>

      {/* Speech Bubble Card with Arrow Pointer */}
      <div className="relative flex-1 max-w-3xl px-5 py-3.5 sm:px-6 sm:py-4 rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-slate-800/95 border border-slate-200/90 dark:border-slate-700/90 shadow-md backdrop-blur-sm text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed">
        {/* Left Arrow Pointer */}
        <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-3.5 h-3.5 bg-white dark:bg-slate-800 rotate-45 border-l border-b border-slate-200/90 dark:border-slate-700/90" />

        <div className="relative z-10 flex flex-wrap items-center gap-2.5">
          <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 shadow-2xs">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
            Devie AI
          </span>
          <span className="font-medium text-slate-800 dark:text-slate-100">{message}</span>
        </div>
      </div>
    </div>
  );
};
