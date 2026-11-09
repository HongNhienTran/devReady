import React from 'react';
import { useNavigate } from 'react-router-dom';

interface TargetGoalBannerProps {
  customTitle?: string;
  customDescription?: string;
  onGoalChange?: () => void;
}

export const TargetGoalBanner: React.FC<TargetGoalBannerProps> = ({
  customTitle,
  customDescription,
  onGoalChange,
}) => {
  const navigate = useNavigate();

  // Tiêu đề & mô tả chung cho nền tảng luyện phỏng vấn kỹ thuật
  const rawTitle = customTitle || 'Tự Tin Chinh Phục Phỏng Vấn Kỹ Thuật';
  const displayTitle = rawTitle.replace(/\s*\([^)]*\)/g, '').trim();
  const displayDesc = customDescription || 'Thực hành phỏng vấn đa chiều cùng trợ lý AI Devie, nhận đánh giá chi tiết và theo dõi sự bứt phá kỹ năng qua từng phiên luyện tập thực tế.';

  const handleAction = () => {
    if (onGoalChange) {
      onGoalChange();
    } else {
      navigate('/interview');
    }
  };

  return (
    <div className="relative w-full py-4 sm:py-8 transition-all duration-300">
      {/* Soft Ambient Organic Pastel Aura Blobs */}
      <div className="absolute -top-12 -left-12 w-96 h-96 bg-amber-200/30 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/4 -right-12 w-[28rem] h-[28rem] bg-blue-200/35 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* Cột trái (6 / 12): Text & Nút hành động */}
        <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
          {/* Main Title */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.35] sm:leading-[1.38] lg:leading-[1.4]">
            {displayTitle}
          </h2>

          {/* Description */}
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed sm:leading-[1.8] font-normal max-w-xl mx-auto lg:mx-0">
            {displayDesc}
          </p>

          {/* Action Button (Warm Rounded Pill) */}
          <div className="pt-2 flex justify-center lg:justify-start">
            <button
              type="button"
              onClick={handleAction}
              className="inline-flex items-center justify-center px-9 py-3.5 text-base font-bold rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-slate-950 active:scale-95 transition-all duration-200 shadow-xl shadow-amber-400/25 hover:shadow-amber-400/40 cursor-pointer"
            >
              Luyện tập phỏng vấn ngay
            </button>
          </div>
        </div>

        {/* Cột phải (6 / 12): Ảnh Banner Chiếm Trọn Nửa Phần Phải (Không hiệu ứng chuyển động) */}
        <div className="lg:col-span-6 flex justify-center items-center">
          <div className="relative w-full max-w-xl flex items-center justify-center">
            <img
              src="/Devie_Home_Banner.png"
              alt="Devie Home Banner"
              className="w-full h-auto max-h-[420px] sm:max-h-[480px] object-contain drop-shadow-2xl"
            />
          </div>
        </div>

      </div>
    </div>
  );
};

