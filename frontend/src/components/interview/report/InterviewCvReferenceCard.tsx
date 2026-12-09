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
    <div className="rounded-2xl bg-white dark:bg-slate-900 border-2 border-slate-300 border-b-[3px] border-b-slate-400/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 overflow-hidden">
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-5 py-4 sm:px-6 sm:py-5 bg-white dark:bg-slate-900">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
            Hồ Sơ CV Tham Chiếu
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800 tabular-nums">
            Điểm: {Math.round(report.cvScore)}/100
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {report.cvAnalysisId && (
            <Link
              to={`/resume/report/${report.cvAnalysisId}`}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 transition cursor-pointer"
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
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 bg-white hover:bg-slate-50 dark:bg-slate-800 border border-slate-300/90 dark:border-slate-700 shadow-2xs transition cursor-pointer"
          >
            <span>Tối ưu CV trong Studio</span>
            <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          </Link>
        </div>
      </div>
    </div>
  );
};
