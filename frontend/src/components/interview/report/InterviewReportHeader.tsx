import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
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

  const overallScore = Math.round(report.overallScore || 0);

  const getScoreColors = (rec: string, score: number) => {
    if (score < 70 || rec === 'NO_HIRE') {
      return {
        strokeColor: 'text-rose-500',
        barColor: 'bg-rose-500',
        boxBg: 'color-mix(in srgb, #f43f5e 3.5%, white)',
        borderColor: 'border-rose-200/90 border-b-rose-300/90 dark:border-rose-800',
      };
    }
    if (score >= 85 || rec === 'STRONG_HIRE') {
      return {
        strokeColor: 'text-emerald-500',
        barColor: 'bg-emerald-500',
        boxBg: 'color-mix(in srgb, #10b981 3.5%, white)',
        borderColor: 'border-emerald-200/90 border-b-emerald-300/90 dark:border-emerald-800',
      };
    }
    if (rec === 'TRAIN_MORE') {
      return {
        strokeColor: 'text-amber-500',
        barColor: 'bg-amber-500',
        boxBg: 'color-mix(in srgb, #f59e0b 3.5%, white)',
        borderColor: 'border-amber-200/90 border-b-amber-300/90 dark:border-amber-800',
      };
    }
    return {
      strokeColor: 'text-blue-500',
      barColor: 'bg-blue-500',
      boxBg: 'color-mix(in srgb, #3b82f6 3.5%, white)',
      borderColor: 'border-blue-200/90 border-b-blue-300/90 dark:border-blue-800',
    };
  };

  const colors = getScoreColors(report.recommendation, overallScore);

  // SVG Ring calculation (radius 22, circumference ~138.2)
  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, overallScore)) / 100) * circumference;

  const isVideo =
    session?.mode === 'VIDEO_CALL' ||
    Boolean(report && report.focusScore && report.focusScore > 0) ||
    Boolean(report && report.attireScore && report.attireScore > 0);

  const techScore = Math.round(report.technicalScore || 0);
  const probScore = Math.round(report.problemSolvingScore || 0);
  const commScore = Math.round(report.communicationScore || 0);
  const focusScore = Math.round(report.focusScore || 0);
  const attireScore = Math.round(report.attireScore || 0);

  const criteriaMetrics = isVideo
    ? [
        {
          name: 'Kiến thức chuyên môn',
          weight: '45%',
          score: techScore,
          color: '#2563EB',
        },
        {
          name: 'Giải quyết vấn đề',
          weight: '25%',
          score: probScore,
          color: '#0D9488',
        },
        {
          name: 'Giao tiếp & Lập luận',
          weight: '15%',
          score: commScore,
          color: '#6366F1',
        },
        {
          name: 'Độ tập trung',
          weight: '7.5%',
          score: focusScore,
          color: '#0284C7',
        },
        {
          name: 'Tác phong phỏng vấn',
          weight: '7.5%',
          score: attireScore,
          color: '#D97706',
        },
      ]
    : [
        {
          name: 'Kiến thức chuyên môn',
          weight: '50%',
          score: techScore,
          color: '#2563EB',
        },
        {
          name: 'Giải quyết vấn đề',
          weight: '30%',
          score: probScore,
          color: '#0D9488',
        },
        {
          name: 'Giao tiếp & Lập luận',
          weight: '20%',
          score: commScore,
          color: '#6366F1',
        },
      ];

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh mục phỏng vấn</span>
        </button>
      </div>

      {/* Main Scorecard Header (Không đóng khung component) */}
      <div className="py-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: Information & Summary (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <h1 className="py-1.5 text-4xl sm:text-5xl lg:text-[50px] font-black tracking-wide text-[#0F172A] dark:text-white drop-shadow-[0_2px_8px_rgba(15,23,42,0.10)] leading-[1.35]">
                KẾT QUẢ PHỎNG VẤN
              </h1>
              <div className="mt-2 h-1.5 w-24 rounded-full bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-blue-400" />
            </div>

            {/* Target Meta Chips (Chữ thường, không in đậm) */}
            <div className="pt-1 flex flex-wrap gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-normal">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 shadow-2xs font-normal">
                <span>{session?.position || 'Chung'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 shadow-2xs font-normal">
                <span>{session?.level || 'Fresher'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 shadow-2xs font-normal">
                <span>{isVideo ? 'Phỏng vấn Video Call' : 'Phỏng vấn Văn bản'}</span>
              </span>
            </div>
          </div>

          {/* Right Column: Overall Score Box */}
          <div
            style={{ backgroundColor: colors.boxBg }}
            className={`lg:col-span-5 relative p-5 sm:p-6 rounded-2xl border border-b-[3px] ${colors.borderColor} shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 space-y-3.5`}
          >
            {/* Exclamation / Info Tooltip at Top Right */}
            <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 group z-30">
              <button
                type="button"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/60 dark:hover:bg-slate-700/60 transition cursor-help focus:outline-none"
                title="Xem chi tiết các trục đánh giá"
                aria-label="Xem chi tiết các trục đánh giá"
              >
                <AlertCircle className="w-4 h-4" />
              </button>

              {/* Hover Popover Tooltip */}
              <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none space-y-2">
                {/* Arrow */}
                <div className="absolute -top-1.5 right-3.5 w-3 h-3 bg-white dark:bg-slate-900 border-t border-l border-slate-200/90 dark:border-slate-700 rotate-45" />

                {/* Criteria Rows with Progress Bars */}
                <div className="space-y-2">
                  {criteriaMetrics.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-1.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-2.5 h-2.5 rounded-xs shrink-0"
                            style={{ backgroundColor: item.color }}
                          />
                          <span className="truncate font-semibold text-slate-800 dark:text-slate-200">
                            {item.name}
                          </span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
                            {item.weight}
                          </span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white shrink-0 ml-2">
                          {item.score}/100
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700/60 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${Math.min(100, Math.max(0, item.score))}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              {/* Circular Gauge Ring */}
              <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                <svg className="w-16 h-16 -rotate-90" viewBox="0 0 54 54">
                  <circle
                    cx="27"
                    cy="27"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="5"
                    className="text-slate-200/80 dark:text-slate-700"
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
              <div className="flex-1 min-w-0 space-y-1">
                <div className="text-base sm:text-lg font-extrabold tracking-wider uppercase text-slate-800 dark:text-slate-200">
                  Điểm Tổng Thể
                </div>
                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl sm:text-5xl font-black text-slate-900 dark:text-white tracking-tight leading-none">
                    {overallScore}
                  </span>
                  <span className="text-base sm:text-lg font-extrabold text-slate-600 dark:text-slate-400">
                    /100
                  </span>
                </div>
              </div>
            </div>

            {/* Horizontal progress bar */}
            <div className="w-full h-2.5 bg-slate-200/70 dark:bg-slate-700 rounded-full overflow-hidden">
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
