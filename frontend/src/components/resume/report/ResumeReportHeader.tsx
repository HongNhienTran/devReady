import React from 'react';
import { Edit3, Mic } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CvAnalysisResult } from '@/services/resumeService';

interface ResumeReportHeaderProps {
  report: CvAnalysisResult;
  onOpenStudio: () => void;
}

export const ResumeReportHeader: React.FC<ResumeReportHeaderProps> = ({
  report,
  onOpenStudio,
}) => {
  const navigate = useNavigate();

  let formattedDate = 'Gần đây';
  try {
    if (report?.analyzedAt) {
      const d = new Date(report.analyzedAt);
      if (!isNaN(d.getTime())) {
        formattedDate = d.toLocaleDateString('vi-VN', {
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    }
  } catch {
    formattedDate = 'Gần đây';
  }

  const handleGoToInterview = () => {
    navigate('/interview', {
      state: {
        position: report.targetPosition,
        level: report.targetLevel,
        techStack: report.targetTechStack
          ? report.targetTechStack.split(/[,;+]/).map((s) => s.trim()).filter(Boolean)
          : [],
        cvId: report.cvId,
        jobDescription: report.jobDescription || '',
      },
    });
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        
        {/* Left: Title & Target Info */}
        <div className="space-y-1.5">
          <div className="flex items-center flex-wrap gap-3">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Báo Cáo Đánh Giá ATS: {report.targetPosition}
            </h1>
            <span className="px-3.5 py-1 rounded-full text-xs sm:text-sm font-bold bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
              {report.targetLevel}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            Thời gian đánh giá: <span className="font-semibold text-slate-800 dark:text-slate-200">{formattedDate}</span>
          </p>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center flex-wrap gap-3">
          <button
            type="button"
            onClick={handleGoToInterview}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition flex items-center gap-2 cursor-pointer"
          >
            <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span>Luyện phỏng vấn</span>
          </button>

          <button
            type="button"
            onClick={onOpenStudio}
            className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition shadow-xs flex items-center gap-2 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>Chỉnh sửa CV (AI Studio)</span>
          </button>
        </div>

      </div>
    </div>
  );
};
