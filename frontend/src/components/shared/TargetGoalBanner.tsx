import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Career, Position } from '@/types';

interface TargetGoalBannerProps {
  careerGoal?: Career;
  positionGoal?: Position;
  customTitle?: string;
  customDescription?: string;
  matchScore?: number;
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
  positionGoal = 'MOBILE_DEVELOPER',
  customTitle,
  customDescription,
  matchScore = 85,
  onGoalChange,
}) => {
  const navigate = useNavigate();

  const info = POSITION_INFO_MAP[positionGoal] || {
    title: customTitle || 'Mobile Application Developer (React Native)',
    desc: customDescription || 'Lập trình viên React Native chịu trách nhiệm phát triển và tối ưu ứng dụng di động đa nền tảng (iOS & Android)',
  };

  const displayTitle = customTitle || info.title;
  const displayDesc = customDescription || info.desc;

  const handleChangeGoal = () => {
    if (onGoalChange) {
      onGoalChange();
    } else {
      navigate('/onboarding');
    }
  };

  return (
    <div className="w-full bg-white dark:bg-slate-900 border-y sm:border sm:rounded-2xl border-slate-200 dark:border-slate-800 transition-colors shadow-sm overflow-hidden my-6">
      <div className="max-w-7xl mx-auto px-6 sm:px-10 py-8 flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Left Content Area */}
        <div className="flex-1 space-y-4 max-w-2xl">
          {/* Subtitle */}
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400 tracking-normal">
            Mục tiêu hiện tại của bạn
          </p>

          {/* Main Title */}
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
            {displayTitle}
          </h2>

          {/* Description */}
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            {displayDesc}
          </p>

          {/* Match Rating Score */}
          <div className="pt-1">
            <p className="text-sm sm:text-base font-semibold text-slate-800 dark:text-slate-200">
              Đánh giá mức độ phù hợp hiện tại:{' '}
              <span className="font-bold text-brand-600 dark:text-brand-400">
                {matchScore}/100
              </span>
            </p>
          </div>

          {/* Change Goal Action Button */}
          <div className="pt-2">
            <button
              type="button"
              onClick={handleChangeGoal}
              className="inline-flex items-center justify-center px-5 py-2 text-sm font-medium rounded-lg border border-slate-400 dark:border-slate-600 bg-transparent text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:border-slate-500 transition-all duration-200 active:scale-95 shadow-sm"
            >
              Thay đổi mục tiêu
            </button>
          </div>
        </div>

        {/* Right Illustration Area */}
        <div className="w-48 sm:w-60 md:w-72 shrink-0 flex items-center justify-center">
          <img
            src="/developer_banner.svg"
            alt="Developer Target Goal"
            className="w-full h-auto text-slate-900 dark:text-white max-h-52 object-contain"
          />
        </div>

      </div>
    </div>
  );
};
