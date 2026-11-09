import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { getLenis, initSmoothScroll, scrollToTop } from '@/utils/smoothScroll';

export const ScrollProgressAndTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const isVisibleRef = useRef(false);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const circleProgressRef = useRef<SVGCircleElement>(null);

  // Cấu hình vòng tròn tiến trình SVG
  const circleRadius = 18;
  const circumference = 2 * Math.PI * circleRadius;

  useEffect(() => {
    const lenis = getLenis() || initSmoothScroll();

    const onScroll = (e: { progress: number; scroll: number; limit: number }) => {
      const progress = Math.min(1, Math.max(0, e.progress || 0));
      const scroll = e.scroll || 0;
      const limit = e.limit || (document.documentElement.scrollHeight - window.innerHeight);

      // 1. Cập nhật thanh tiến trình đỉnh bằng GPU Transform (ScaleX), không kích hoạt reflow
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`;
      }

      // 2. Cập nhật vòng tròn tiến trình SVG quanh nút cuộn
      if (circleProgressRef.current) {
        const offset = circumference - progress * circumference;
        circleProgressRef.current.style.strokeDashoffset = `${offset}px`;
      }

      // 3. Chỉ kích hoạt re-render React khi trạng thái hiển thị nút thay đổi (vượt ngưỡng 240px)
      const shouldShow = scroll > 240 && limit > 80;
      if (shouldShow !== isVisibleRef.current) {
        isVisibleRef.current = shouldShow;
        setIsVisible(shouldShow);
      }
    };

    lenis.on('scroll', onScroll);

    // Initial check
    onScroll({
      progress: lenis.progress || 0,
      scroll: lenis.scroll || 0,
      limit: lenis.limit || (document.documentElement.scrollHeight - window.innerHeight),
    });

    return () => {
      lenis.off('scroll', onScroll);
    };
  }, [circumference]);

  return (
    <>
      {/* 1. Thanh tiến trình đọc trên đỉnh trang - Tối ưu GPU compositing (scaleX) */}
      <div className="fixed top-0 left-0 right-0 h-[3px] z-[60] bg-transparent pointer-events-none">
        <div
          ref={progressBarRef}
          className="h-full w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-amber-500 origin-left will-change-transform rounded-r-full shadow-[0_0_12px_rgba(37,99,235,0.7)]"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* 2. Nút nổi quay về đầu trang kết hợp vòng tròn tiến trình SVG */}
      {isVisible && (
        <div className="fixed bottom-6 right-6 z-40 animate-scaleUp">
          <button
            type="button"
            onClick={() => scrollToTop(false)}
            className="group relative w-12 h-12 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 shadow-xl shadow-slate-900/10 hover:shadow-2xl hover:border-blue-500/80 dark:hover:border-blue-400 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-blue-400 active:scale-95 transition-all duration-200 flex items-center justify-center cursor-pointer"
            title="Cuộn mượt lên đầu trang"
            aria-label="Cuộn lên đầu trang"
          >
            {/* Vòng tròn tiến trình SVG bao quanh nút */}
            <svg className="absolute inset-0 w-12 h-12 -rotate-90 pointer-events-none p-1">
              <circle
                cx="20"
                cy="20"
                r={circleRadius}
                className="stroke-slate-200/60 dark:stroke-slate-800/80"
                strokeWidth="2.5"
                fill="none"
              />
              <circle
                ref={circleProgressRef}
                cx="20"
                cy="20"
                r={circleRadius}
                className="stroke-blue-600 dark:stroke-blue-400 will-change-transform"
                strokeWidth="2.5"
                strokeDasharray={circumference}
                strokeDashoffset={circumference}
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            {/* Mũi tên hướng lên */}
            <ArrowUp className="w-4 h-4 transition-transform duration-200 group-hover:-translate-y-0.5" />
          </button>
        </div>
      )}
    </>
  );
};
