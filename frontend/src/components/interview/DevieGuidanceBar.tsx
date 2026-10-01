import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';

interface DevieGuidanceBarProps {
  message?: string;
}

export const DevieGuidanceBar: React.FC<DevieGuidanceBarProps> = ({
  message = 'Chào bạn! Hãy thực hiện đầy đủ các bước theo hướng dẫn nhé!'
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Khi cuộn xuống qua khỏi banner header (> 180px)
      if (window.scrollY > 180) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* 1. Vị trí tĩnh ban đầu ở đầu trang (khi chưa cuộn xuống) */}
      <div
        className={`w-full transition-all duration-500 ease-out ${
          isScrolled ? 'opacity-0 h-0 my-0 overflow-hidden pointer-events-none' : 'opacity-100 py-2 my-2'
        }`}
      >
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          {/* Devie Character */}
          <div className="relative shrink-0 flex items-center justify-center">
            <img
              src="/Devie_Guide.png"
              alt="Devie AI Guide"
              className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 lg:w-32 lg:h-32 object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300 pointer-events-none"
            />
          </div>

          {/* Speech Bubble */}
          <div className="relative flex-1 max-w-3xl px-5 py-3 sm:px-6 sm:py-3.5 rounded-2xl sm:rounded-3xl bg-white/95 dark:bg-slate-850/95 border border-slate-200/90 dark:border-slate-750/90 shadow-md backdrop-blur-md text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed">
            {/* Left Arrow Pointer */}
            <div className="absolute top-1/2 -left-2 -translate-y-1/2 w-3.5 h-3.5 bg-white dark:bg-slate-850 rotate-45 border-l border-b border-slate-200/90 dark:border-slate-750/90" />

            <div className="relative z-10 flex flex-wrap items-center gap-2.5">
              <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 shadow-2xs">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
                Devie AI
              </span>
              <span className="font-medium text-slate-800 dark:text-slate-100">{message}</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Trợ lý Devie trôi dạt mượt mà sang bên trái khi cuộn xuống (Dành cho màn hình Desktop) */}
      <div
        className={`fixed top-24 z-40 transition-all duration-500 ease-out hidden xl:block ${
          isScrolled
            ? 'opacity-100 translate-x-0 pointer-events-auto left-1.5 xl:left-2.5 2xl:left-6'
            : 'opacity-0 -translate-x-12 pointer-events-none left-0'
        }`}
      >
        {isMinimized ? (
          /* Nút Devie thu nhỏ khi người dùng click thu gọn */
          <button
            type="button"
            onClick={() => setIsMinimized(false)}
            className="group relative flex items-center gap-1.5 p-1.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-brand-300 dark:border-brand-700 shadow-xl backdrop-blur-md hover:scale-105 transition-all cursor-pointer"
            title="Mở rộng hướng dẫn Devie"
          >
            <img
              src="/Devie_Guide.png"
              alt="Devie AI"
              className="w-10 h-10 object-contain drop-shadow-md"
            />
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-ping absolute top-1.5 right-1.5" />
            <ChevronRight className="w-3.5 h-3.5 text-brand-600 group-hover:translate-x-0.5 transition-transform" />
          </button>
        ) : (
          /* Khung Devie nổi bên trái hướng dẫn chi tiết (kích thước gọn gàng, không lấn form) */
          <div className="w-[165px] xl:w-[178px] 2xl:w-[205px] flex flex-col items-center gap-1.5 animate-fadeIn">
            {/* Devie Character */}
            <div className="relative group cursor-pointer" onClick={() => setIsMinimized(true)} title="Thu nhỏ">
              <img
                src="/Devie_Guide.png"
                alt="Devie AI Guide"
                className="w-14 h-14 2xl:w-16 2xl:h-16 object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-md bg-slate-900/80 text-white text-[9px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                Thu gọn
              </span>
            </div>

            {/* Speech Bubble Card */}
            <div className="relative w-full p-2.5 2xl:p-3 rounded-2xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 shadow-xl backdrop-blur-md text-xs text-slate-700 dark:text-slate-200 leading-relaxed space-y-2">
              {/* Up Arrow Pointer */}
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 bg-white dark:bg-slate-900 rotate-45 border-t border-l border-slate-200/90 dark:border-slate-800" />

              {/* Header Badge & Action */}
              <div className="flex items-center justify-between gap-1 border-b border-slate-100 dark:border-slate-800/80 pb-1.5">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 truncate">
                  <Sparkles className="w-2.5 h-2.5 text-brand-500 animate-spin shrink-0" />
                  Devie nhắc bạn
                </span>
                <button
                  type="button"
                  onClick={() => setIsMinimized(true)}
                  className="p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer shrink-0"
                  title="Thu nhỏ sang góc"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
              </div>

              {/* Content text */}
              <p className="font-medium text-slate-800 dark:text-slate-100 text-[11px] 2xl:text-xs leading-snug">
                {message}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* 3. Dành cho màn hình nhỏ (< xl / Tablet / Mobile): Giữ thanh gọn gàng ở đỉnh khi cuộn */}
      <div
        className={`fixed top-16 inset-x-0 z-30 px-3 py-2 transition-all duration-300 xl:hidden ${
          isScrolled
            ? 'opacity-100 translate-y-0 pointer-events-auto bg-white/95 dark:bg-slate-900/95 border-b border-slate-200 dark:border-slate-800 shadow-sm backdrop-blur-md'
            : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="max-w-xl mx-auto flex items-center gap-2.5 text-xs text-slate-700 dark:text-slate-200">
          <img src="/Devie_Guide.png" alt="Devie AI" className="w-7 h-7 object-contain shrink-0" />
          <span className="font-medium truncate">{message}</span>
        </div>
      </div>
    </>
  );
};
