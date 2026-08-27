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
    <div className="relative w-full max-w-5xl mx-auto py-4 sm:py-6 transition-all duration-300">
      {/* Background Decorative Ambient Glow */}
      <div className="absolute -top-10 -left-10 w-80 h-80 bg-blue-300/20 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/4 -right-10 w-96 h-96 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Content */}
        <div className="md:col-span-7 space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-brand-50 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 border border-brand-200 dark:border-brand-800/60 shadow-2xs backdrop-blur-xs">
            <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse" />
            {current.badge}
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {current.title}
          </h1>

          <p className="text-base sm:text-lg font-semibold text-brand-600 dark:text-brand-400">
            {current.subtitle}
          </p>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 max-w-xl mx-auto md:mx-0 leading-relaxed font-normal">
            {current.description}
          </p>

          <div className="pt-2 flex justify-center md:justify-start">
            <button
              type="button"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-bold text-slate-950 bg-[#FBBF24] hover:bg-[#F59E0B] active:scale-95 transition-all shadow-lg shadow-amber-400/25 cursor-pointer"
            >
              <span>{current.cta}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Illustration / Learning Banner */}
        <div className="md:col-span-5 flex justify-center items-center">
          <div className="relative w-full max-w-xs sm:max-w-sm flex items-center justify-center">
            <img
              src="/Devie_Learning_Banner.png"
              alt="Flashcards & Learning Banner"
              className="relative w-full h-auto max-h-52 sm:max-h-60 object-contain drop-shadow-xl hover:scale-105 transition-transform duration-300"
            />
          </div>
        </div>
      </div>

      {/* Carousel Dots */}
      <div className="flex items-center justify-center gap-2 pt-6">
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
