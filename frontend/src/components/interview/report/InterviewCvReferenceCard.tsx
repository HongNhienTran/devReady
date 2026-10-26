import React from 'react';
import { Link } from 'react-router-dom';
import { InterviewReport, InterviewSession } from '@/types';
import { ArrowRight } from 'lucide-react';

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
    <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div className="space-y-0.5">
        <div className="flex items-center gap-2.5 flex-wrap">
          <span className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
            Hồ sơ CV
          </span>
          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            Điểm: {Math.round(report.cvScore)}/100
          </span>
        </div>
        <p className="text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300">
          Đánh giá mức độ phù hợp của hồ sơ với vị trí ứng tuyển.
        </p>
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
          to={report.cvId || session?.cvId ? `/resume/editor/${report.cvId || session?.cvId}` : '/resume'}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer shadow-xs"
        >
          <span>Tối ưu CV trong Studio</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
