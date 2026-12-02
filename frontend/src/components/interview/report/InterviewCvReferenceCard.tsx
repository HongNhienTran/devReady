import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { InterviewReport, InterviewSession } from '@/types';

interface InterviewCvReferenceCardProps {
  report: InterviewReport;
  session: InterviewSession | null;
}

export const InterviewCvReferenceCard: React.FC<InterviewCvReferenceCardProps> = ({
  report,
  session,
}) => {
  if (report.cvScore === undefined || report.cvScore === null) {
    return null;
  }

  return (
    <div className="rounded-2xl bg-[#CDE3FE] dark:bg-slate-900 border-2 border-[#B6D3F7] dark:border-slate-800 overflow-hidden">
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 bg-[#F2F7FE] dark:bg-slate-800/50">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-base sm:text-lg font-bold text-[#10233F] dark:text-white tracking-tight">
            Hồ sơ CV tham chiếu
          </span>
          <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-[#E5EFFC] text-[#1D4B94] dark:bg-blue-950/60 dark:text-blue-300 border border-[#CFE0F6] dark:border-blue-800 tabular-nums">
            Điểm: {Math.round(report.cvScore)}/100
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {report.cvAnalysisId && (
            <Link
              to={`/resume/report/${report.cvAnalysisId}`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1D4ED8] hover:text-[#163EA8] dark:text-blue-400 dark:hover:text-blue-300 transition cursor-pointer"
            >
              <span>Xem chi tiết</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
          <Link
            to={
              report.cvId || session?.cvId
                ? `/resume/editor/${report.cvId || session?.cvId}`
                : '/resume'
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold text-[#1F3352] dark:text-slate-100 bg-white hover:bg-[#F5F9FF] dark:bg-slate-800 border border-[#D2E0F2] dark:border-slate-600 transition cursor-pointer"
          >
            <span>Tối ưu CV trong Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
