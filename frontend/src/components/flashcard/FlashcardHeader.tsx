import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';

export const FlashcardHeader: React.FC = () => {
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    {
      badge: 'Spaced Repetition & Active Recall',
      title: 'Học tập cùng bộ Flashcard',
      subtitle: 'Chinh phục kiến thức cùng devReady',
      description: 'Ôn tập nhanh kiến thức qua các tấm thẻ hai mặt, giúp củng cố bộ nhớ ngắn hạn thành dài hạn với thuật toán lặp lại ngắt quãng thông minh.',
      cta: 'Luyện tập ngay'
    },
    {
      badge: 'Daily Adaptive Challenge',
      title: 'Thử thách thẻ khó nhớ mỗi ngày',
      subtitle: 'Tối ưu hóa thời gian ghi nhớ của bạn',
      description: 'AI tự động tổng hợp các thuật ngữ bạn hay quên và phân bổ lịch ôn tập định kỳ để đạt phản xạ phỏng vấn tốt nhất.',
      cta: 'Bắt đầu thử thách'
    }
  ];

  const current = slides[activeSlide];

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-50/90 via-indigo-50/50 to-purple-50/70 dark:from-slate-800/80 dark:via-indigo-950/30 dark:to-slate-900/90 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 transition-all duration-300 shadow-sm">
      <div className="absolute top-0 right-1/4 w-72 h-72 bg-brand-400/10 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Left Content */}
        <div className="flex-1 space-y-3.5 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-brand-100 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/50">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            {current.badge}
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            {current.title}
          </h1>

          <p className="text-base sm:text-lg font-medium text-brand-600 dark:text-brand-400">
            {current.subtitle}
          </p>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
            {current.description}
          </p>

          <div className="pt-2">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white bg-brand-600 hover:bg-brand-500 active:scale-95 transition-all shadow-md shadow-brand-500/20 cursor-pointer"
            >
              <span>{current.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Illustration / Learning Banner */}
        <div className="w-44 sm:w-52 md:w-60 shrink-0 flex items-center justify-center">
          <div className="relative group">
            <div className="absolute -inset-2 bg-gradient-to-r from-brand-500 to-indigo-500 rounded-2xl blur-xl opacity-20 group-hover:opacity-40 transition duration-500" />
            <img
              src="/Devie_Learning_Banner.png"
              alt="Flashcards & Learning Banner"
              className="relative w-full h-auto max-h-44 sm:max-h-52 object-contain transform group-hover:scale-105 transition-transform duration-300 drop-shadow-md"
            />
          </div>
        </div>
      </div>

      {/* Carousel Dots */}
      <div className="flex items-center justify-center gap-2 pt-4">
        {slides.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setActiveSlide(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${
              activeSlide === idx ? 'w-6 bg-brand-600 dark:bg-brand-400' : 'w-2 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400'
            }`}
            title={`Slide ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  );
};
