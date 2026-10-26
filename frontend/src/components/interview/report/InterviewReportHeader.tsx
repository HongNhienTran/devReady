import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { InterviewReport, InterviewSession } from '@/types';

interface InterviewReportHeaderProps {
  report: InterviewReport;
  session: InterviewSession | null;
}

export const InterviewReportHeader: React.FC<InterviewReportHeaderProps> = ({
  report,
  session,
}) => {
  const navigate = useNavigate();

  const getRecommendationColors = (rec: string) => {
    switch (rec) {
      case 'STRONG_HIRE':
        return {
          strokeColor: 'text-emerald-500',
          barColor: 'bg-emerald-500',
        };
      case 'HIRE':
        return {
          strokeColor: 'text-blue-500',
          barColor: 'bg-blue-500',
        };
      case 'TRAIN_MORE':
        return {
          strokeColor: 'text-amber-500',
          barColor: 'bg-amber-500',
        };
      default:
        return {
          strokeColor: 'text-rose-500',
          barColor: 'bg-rose-500',
        };
    }
  };

  const colors = getRecommendationColors(report.recommendation);
  const overallScore = Math.round(report.overallScore || 0);

  // SVG Ring calculation (radius 22, circumference ~138.2)
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, overallScore)) / 100) * circumference;

  const isVideo = session?.mode === 'VIDEO_CALL';

  return (
    <div className="space-y-4">
      {/* Top Breadcrumb */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh mục phỏng vấn</span>
        </button>
      </div>

      {/* Main Scorecard Banner (Clean modern layout) */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: Information & Summary (7 cols) */}
          <div className="lg:col-span-7 space-y-3.5">
            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-black tracking-tight text-slate-900 dark:text-white">
                Báo Cáo Tổng Kết Năng Lực Phỏng Vấn
              </h1>
            </div>

            {/* Target Meta Chips */}
            <div className="pt-1 flex flex-wrap gap-2 text-xs sm:text-sm text-slate-800 dark:text-slate-200 font-semibold">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700">
                <span>{' '}
                  <strong className="font-extrabold text-slate-900 dark:text-white">
                    {session?.position || 'Chung'}
                  </strong>
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700">
                <span>{' '}
                  <strong className="font-extrabold text-slate-900 dark:text-white">
                    {session?.level || 'Fresher'}
                  </strong>
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-slate-100/70 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700">
                <span>{' '}
                  <strong className="font-extrabold text-slate-900 dark:text-white">
                    {isVideo ? 'Phỏng vấn Video Call' : 'Phỏng vấn Văn bản'}
                  </strong>
                </span>
              </span>
            </div>
          </div>

          {/* Right Column: Overall Score Box (5 cols) */}
          <div className="lg:col-span-5 p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-800/50 border border-slate-200/90 dark:border-slate-700/80 shadow-sm space-y-3.5">
            <div className="flex items-center gap-4">
              {/* Circular Gauge Ring */}
              <div className="relative w-14 h-14 shrink-0 flex items-center justify-center">
                <svg className="w-14 h-14 -rotate-90" viewBox="0 0 54 54">
                  <circle
                    cx="27"
                    cy="27"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="5"
                    className="text-slate-100 dark:text-slate-700"
                    fill="transparent"
                  />
                  <circle
                    cx="27"
                    cy="27"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="5"
                    className={`${colors.strokeColor} transition-all duration-700 ease-out`}
                    fill="transparent"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                  />
                </svg>
              </div>

              {/* Score label & value */}
              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="text-xs font-black tracking-wider uppercase text-slate-700 dark:text-slate-300">
                  Điểm Tổng Thể
                </div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                    {overallScore}
                  </span>
                  <span className="text-sm font-extrabold text-slate-500 dark:text-slate-400">/100</span>
                </div>
              </div>
            </div>

            {/* Horizontal progress bar */}
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${colors.barColor} rounded-full transition-all duration-700`}
                style={{ width: `${Math.min(100, Math.max(0, overallScore))}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


