import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Position } from '@/types';
import { MatchScoreBreakdown } from '@/services/candidateService';
import { MatchScoreDetailModal } from '@/components/shared/MatchScoreDetailModal';

interface TargetGoalBannerProps {
  positionGoal?: Position;
  customTitle?: string;
  customDescription?: string;
  matchScore?: number | null;
  matchScoreBreakdown?: MatchScoreBreakdown | null;
  onGoalChange?: () => void;
}

const POSITION_INFO_MAP: Record<Position, { title: string; desc: string }> = {
  MOBILE_DEVELOPER: {
    title: 'Mobile Developer',
    desc: 'Phát triển và tối ưu ứng dụng di động mượt mà, nâng cao trải nghiệm người dùng trên các nền tảng di động',
  },
  BACKEND_DEVELOPER: {
    title: 'Backend Developer',
    desc: 'Phát triển hệ thống máy chủ, xử lý nghiệp vụ, quản trị cơ sở dữ liệu và tối ưu hiệu năng các dịch vụ API',
  },
  FRONTEND_DEVELOPER: {
    title: 'Frontend Developer',
    desc: 'Chuyên sâu xây dựng giao diện tương tác trực quan, tối ưu trải nghiệm người dùng và tính tương thích trên mọi thiết bị',
  },
  FULLSTACK_DEVELOPER: {
    title: 'Fullstack Developer',
    desc: 'Làm chủ toàn diện từ giao diện người dùng đến hệ thống xử lý phía máy chủ và tích hợp cơ sở dữ liệu',
  },
  DATA_ENGINEER: {
    title: 'Data Engineer',
    desc: 'Thiết kế kiến trúc luồng dữ liệu, xử lý và tích hợp dữ liệu quy mô lớn phục vụ phân tích và kinh doanh',
  },
  AI_ENGINEER: {
    title: 'AI Engineer',
    desc: 'Nghiên cứu, tích hợp các mô hình trí tuệ nhân tạo, tối ưu thuật toán và triển khai ứng dụng thông minh',
  },
  DEVOPS_ENGINEER: {
    title: 'DevOps Engineer',
    desc: 'Quản trị hạ tầng vận hành, tự động hóa chu trình triển khai phần mềm và đảm bảo tính liên tục của hệ thống',
  },
  QA_AUTOMATION: {
    title: 'QA Automation Tester',
    desc: 'Đảm bảo chất lượng sản phẩm phần mềm thông qua các quy trình kiểm thử tự động và tiêu chuẩn kiểm định độ tin cậy',
  },
};

export const TargetGoalBanner: React.FC<TargetGoalBannerProps> = ({
  positionGoal,
  customTitle,
  customDescription,
  matchScore,
  matchScoreBreakdown,
  onGoalChange,
}) => {
  const navigate = useNavigate();
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const isGoalSet = Boolean(positionGoal || customTitle);
  const info = positionGoal ? POSITION_INFO_MAP[positionGoal] : null;

  // Loại bỏ hoàn toàn dấu ngoặc đơn và nội dung bên trong nếu có (VD: "Frontend Developer (React / TypeScript)" -> "Frontend Developer")
  const rawTitle = customTitle || info?.title || 'Chưa thiết lập mục tiêu nghề nghiệp';
  const displayTitle = rawTitle.replace(/\s*\([^)]*\)/g, '').trim();
  const displayDesc = customDescription || info?.desc || 'Hãy thiết lập mục tiêu nghề nghiệp và vị trí ứng tuyển để AI Devie có thể đánh giá mức độ phù hợp và đề xuất lộ trình luyện tập chuẩn xác nhất cho bạn.';

  const handleChangeGoal = () => {
    if (onGoalChange) {
      onGoalChange();
    } else {
      navigate('/onboarding');
    }
  };

  const renderMatchScore = () => {
    if (!isGoalSet) {
      return (
        <span className="text-sm font-semibold text-amber-600 dark:text-amber-400">
          Thiết lập mục tiêu để kích hoạt đánh giá
        </span>
      );
    }

    const effectiveScore = (matchScoreBreakdown?.hasCv && matchScoreBreakdown?.hasInterview && matchScoreBreakdown?.cvScore != null && matchScoreBreakdown?.interviewScore != null)
      ? Math.round(0.5 * matchScoreBreakdown.cvScore + 0.5 * matchScoreBreakdown.interviewScore)
      : (matchScoreBreakdown?.hasCv && matchScoreBreakdown?.cvScore != null)
        ? Math.round(matchScoreBreakdown.cvScore)
        : (matchScoreBreakdown?.hasInterview && matchScoreBreakdown?.interviewScore != null)
          ? Math.round(matchScoreBreakdown.interviewScore)
          : matchScore;

    if (effectiveScore === undefined || effectiveScore === null) {
      return (
        <div className="inline-flex items-center gap-2">
          <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
            Chưa đủ dữ liệu đánh giá
          </span>
          <button
            type="button"
            onClick={() => setIsDetailModalOpen(true)}
            className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 transition cursor-pointer"
            title="Xem cách tính điểm phù hợp"
          >
            <span>Cách tính</span>
          </button>
        </div>
      );
    }

    return (
      <div className="inline-flex items-center gap-2">
        <button
          type="button"
          onClick={() => setIsDetailModalOpen(true)}
          className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold text-slate-800 dark:text-slate-100 hover:text-brand-600 dark:hover:text-brand-400 bg-slate-100/90 hover:bg-brand-50/80 dark:bg-slate-800 dark:hover:bg-slate-750 border border-slate-200/90 dark:border-slate-700 transition cursor-pointer group"
          title="Xem chi tiết cách tính điểm và nhận định từ Devie"
        >
          <span className="text-sm font-black text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400">
            {effectiveScore}/100
          </span>
          <span className="text-slate-300 dark:text-slate-600">|</span>
          <span className="font-semibold text-slate-600 dark:text-slate-300 group-hover:text-brand-600 dark:group-hover:text-brand-400 underline decoration-slate-300 underline-offset-2">
            Xem chi tiết
          </span>
        </button>
      </div>
    );
  };

  return (
    <div className="relative w-full py-4 sm:py-8 transition-all duration-300">
      {/* Soft Ambient Organic Pastel Aura Blobs */}
      <div className="absolute -top-12 -left-12 w-96 h-96 bg-amber-200/30 dark:bg-amber-500/10 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/4 -right-12 w-[28rem] h-[28rem] bg-blue-200/35 dark:bg-brand-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        
        {/* Cột trái (6 / 12): Text & Thông tin mục tiêu */}
        <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
          {/* Main Title */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.15]">
            {displayTitle}
          </h2>

          {/* Description */}
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed font-normal max-w-xl mx-auto lg:mx-0">
            {displayDesc}
          </p>

          {/* Match Rating Score Pill */}
          <div className="pt-1 flex items-center justify-center lg:justify-start gap-3">
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200/80 dark:border-slate-700/80 shadow-xs backdrop-blur-sm">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Đánh giá độ phù hợp:</span>
              {renderMatchScore()}
            </div>
          </div>

          {/* Change Goal Action Button (Warm Rounded Pill) */}
          <div className="pt-2 flex justify-center lg:justify-start">
            <button
              type="button"
              onClick={handleChangeGoal}
              className="inline-flex items-center justify-center px-9 py-3.5 text-base font-bold rounded-full bg-[#FBBF24] hover:bg-[#F59E0B] text-slate-950 active:scale-95 transition-all duration-200 shadow-xl shadow-amber-400/25 hover:shadow-amber-400/40 cursor-pointer"
            >
              {isGoalSet ? 'Thay đổi mục tiêu' : 'Thiết lập mục tiêu ngay'}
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

      {/* Modal Chi Tiết Đánh Giá Độ Phù Hợp */}
      <MatchScoreDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        breakdown={matchScoreBreakdown}
        overallScore={matchScore}
        positionTitle={displayTitle}
      />
    </div>
  );
};
