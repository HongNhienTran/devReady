import React from 'react';
import { Link } from 'react-router-dom';
import { InterviewReport, InterviewSession } from '@/types';
import { ArrowRight, FileText } from 'lucide-react';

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
    <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] hover:-translate-y-0.5 dark:shadow-none overflow-hidden transition-all duration-200">
      <div className="w-full flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 sm:p-6 bg-slate-50/80 dark:bg-slate-800/50">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="w-9 h-9 rounded-xl bg-blue-600/10 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5" />
          </div>
          <span className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Hồ sơ CV
          </span>
          <span className="px-3 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200/90 dark:border-blue-800">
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
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 bg-white dark:bg-slate-800 border border-slate-200/95 border-b-[2px] border-b-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer shadow-sm"
          >
            <span>Tối ưu CV trong Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
};
