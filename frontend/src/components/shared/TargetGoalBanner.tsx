import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Position } from '@/types';

interface TargetGoalBannerProps {
  positionGoal?: Position;
  customTitle?: string;
  customDescription?: string;
  matchScore?: number | null;
  onGoalChange?: () => void;
}

const POSITION_INFO_MAP: Record<Position, { title: string; desc: string }> = {
  MOBILE_DEVELOPER: {
    title: 'Mobile Application Developer (React Native)',
    desc: 'Lập trình viên React Native chịu trách nhiệm phát triển và tối ưu ứng dụng di động đa nền tảng (iOS & Android)',
  },
  BACKEND_DEVELOPER: {
    title: 'Backend Developer (Java / Spring Boot)',
    desc: 'Kỹ sư phát triển hệ thống Backend hiệu năng cao, cơ sở dữ liệu PostgreSQL và kiến trúc Microservices / Modulith',
  },
  FRONTEND_DEVELOPER: {
    title: 'Frontend Developer (React / TypeScript)',
    desc: 'Kỹ sư chuyên sâu phát triển giao diện Web tương tác cao, tối ưu trải nghiệm người dùng và responsive đa thiết bị',
  },
  FULLSTACK_DEVELOPER: {
    title: 'Fullstack Developer (Java + React)',
    desc: 'Kỹ sư toàn diện phụ trách cả giao diện Frontend hiện đại và hệ thống Backend / API vững chắc',
  },
  DATA_ENGINEER: {
    title: 'Data Engineer (Python / SQL / ETL)',
    desc: 'Kỹ sư thiết kế kiến trúc luồng dữ liệu lớn, xử lý ETL và xây dựng Data Warehouse cho doanh nghiệp',
  },
  AI_ENGINEER: {
    title: 'AI / LLM Engineer (Spring AI / Ollama)',
    desc: 'Kỹ sư tích hợp mô hình ngôn ngữ lớn LLM, RAG và phát triển các tác vụ AI thông minh',
  },
  DEVOPS_ENGINEER: {
    title: 'DevOps / Cloud Engineer (Docker / K8s)',
    desc: 'Kỹ sư quản lý hạ tầng đám mây, tự động hóa quy trình CI/CD và đảm bảo tính sẵn sàng cao của hệ thống',
  },
  QA_AUTOMATION: {
    title: 'QA / Automation Tester (Selenium / JUnit)',
    desc: 'Kỹ sư đảm bảo chất lượng phần mềm thông qua kiểm thử tự động, tích hợp liên tục và tối ưu độ tin cậy',
  },
};

export const TargetGoalBanner: React.FC<TargetGoalBannerProps> = ({
  positionGoal,
  customTitle,
  customDescription,
  matchScore,
  onGoalChange,
}) => {
  const navigate = useNavigate();

  const isGoalSet = Boolean(positionGoal || customTitle);
  const info = positionGoal ? POSITION_INFO_MAP[positionGoal] : null;

  const displayTitle = customTitle || info?.title || 'Chưa thiết lập mục tiêu nghề nghiệp';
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

    if (matchScore === undefined || matchScore === null) {
      return (
        <div className="inline-flex items-center gap-2">
          <span className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
            Chưa đủ dữ liệu đánh giá
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 hidden sm:inline">
            (Nộp CV hoặc phỏng vấn để mở khóa)
          </span>
        </div>
      );
    }

    let badgeStyle = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
    let badgeLabel = 'Rất phù hợp';

    if (matchScore >= 80) {
      badgeStyle = 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800';
      badgeLabel = 'Rất phù hợp';
    } else if (matchScore >= 65) {
      badgeStyle = 'bg-blue-50 text-brand-700 dark:bg-blue-950/50 dark:text-brand-300 border-blue-200 dark:border-blue-800';
      badgeLabel = 'Khá phù hợp';
    } else if (matchScore >= 50) {
      badgeStyle = 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200 dark:border-amber-800';
      badgeLabel = 'Cần rèn luyện thêm';
    } else {
      badgeStyle = 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300 border-rose-200 dark:border-rose-800';
      badgeLabel = 'Cần bổ sung kiến thức';
    }

    return (
      <div className="inline-flex items-center gap-2">
        <span className="text-sm font-extrabold text-slate-900 dark:text-white">
          {matchScore}/100
        </span>
        <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${badgeStyle}`}>
          {badgeLabel}
        </span>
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
    </div>
  );
};
