import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { InterviewReport, InterviewSession } from '@/types';
import { formatPositionToVietnamese } from '@/utils/positionUtils';

interface InterviewReportHeaderProps {
  report: InterviewReport;
  session: InterviewSession | null;
}

export const InterviewReportHeader: React.FC<InterviewReportHeaderProps> = ({
  report,
  session,
}) => {
  const navigate = useNavigate();

  const overallScore = Math.min(100, Math.max(0, Math.round(report.overallScore || 0)));

  const getScoreColors = (score: number) => {
    if (score < 70 || report.recommendation === 'NO_HIRE') {
      return {
        strokeColor: 'text-rose-500',
        barColor: 'bg-rose-500',
        badgeText: 'Cần củng cố thêm',
        badgeClass:
          'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
        boxBg: 'color-mix(in srgb, #f43f5e 3.5%, white)',
        borderColor: 'border-rose-300 border-b-rose-400 dark:border-rose-700',
      };
    }
    if (score >= 85) {
      return {
        strokeColor: 'text-emerald-500',
        barColor: 'bg-emerald-500',
        badgeText: 'Xuất sắc - Đạt chuẩn cao',
        badgeClass:
          'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
        boxBg: 'color-mix(in srgb, #10b981 3.5%, white)',
        borderColor: 'border-emerald-300 border-b-emerald-400 dark:border-emerald-700',
      };
    }
    return {
      strokeColor: 'text-blue-500',
      barColor: 'bg-blue-500',
      badgeText: 'Khá - Đạt ngưỡng tốt',
      badgeClass:
        'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-300 dark:border-blue-700',
      boxBg: 'color-mix(in srgb, #3b82f6 3.5%, white)',
      borderColor: 'border-blue-300 border-b-blue-400 dark:border-blue-700',
    };
  };

  const colors = getScoreColors(overallScore);

  // SVG Ring calculation (matching ResumeReportHeader)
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
      { name: 'Kiến thức chuyên môn', weight: '45%', score: techScore, color: '#2563EB' },
      { name: 'Giải quyết vấn đề', weight: '25%', score: probScore, color: '#F97316' },
      { name: 'Giao tiếp & Lập luận', weight: '15%', score: commScore, color: '#6366F1' },
      { name: 'Độ tập trung', weight: '7.5%', score: focusScore, color: '#EF4444' },
      { name: 'Tác phong phỏng vấn', weight: '7.5%', score: attireScore, color: '#06B6D4' },
    ]
    : [
      { name: 'Kiến thức chuyên môn', weight: '50%', score: techScore, color: '#2563EB' },
      { name: 'Giải quyết vấn đề', weight: '30%', score: probScore, color: '#F97316' },
      { name: 'Giao tiếp & Lập luận', weight: '20%', score: commScore, color: '#6366F1' },
    ];

  let formattedDate = '';
  try {
    const rawDate = session?.endedAt || session?.createdAt;
    if (rawDate) {
      const d = new Date(rawDate);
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
    formattedDate = '';
  }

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

      {/* Main Scorecard Header: Title + Meta (Left) & Overall Score + Vertical Criteria Bars (Right) */}
      <div className="py-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: Title & Session Meta Chips (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            <div>
              <h3 className="py-1.5 text-2xl sm:text-1xl lg:text-[30px] font-black tracking-wide text-[#0F172A] dark:text-white drop-shadow-[0_2px_8px_rgba(15,23,42,0.10)] leading-[1.25]">
                KẾT QUẢ PHỎNG VẤN
              </h3>
            </div>

            <div className="pt-1 flex flex-wrap gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800/80 border-2 border-slate-300 dark:border-slate-700 shadow-2xs">
                <span>
                  {session?.position ? formatPositionToVietnamese(session.position) : 'Chung'}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800/80 border-2 border-slate-300 dark:border-slate-700 shadow-2xs">
                <span>{session?.level || 'Fresher'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800/80 border-2 border-slate-300 dark:border-slate-700 shadow-2xs">
                <span>{isVideo ? 'Phỏng vấn Video Call' : 'Phỏng vấn Văn bản'}</span>
              </span>
              {formattedDate && (
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white dark:bg-slate-800/80 border-2 border-slate-300 dark:border-slate-700 shadow-2xs">
                  <span>Hoàn thành lúc: {formattedDate}</span>
                </span>
              )}
            </div>
          </div>

          {/* Right Column: Overall Score (Left) + Vertical Criteria Bars (Right) (7 cols) */}
          <div
            style={{ backgroundColor: colors.boxBg }}
            className={`lg:col-span-7 relative p-5 sm:p-6 rounded-2xl border-2 border-b-[3px] ${colors.borderColor} shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200`}
          >
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Left Side inside Score Box: Circular Gauge + Score + Badge + Overall Bar */}
              <div className="sm:col-span-5 space-y-3.5">
                <div className="flex items-center gap-3.5">
                  <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                    <svg className="w-16 h-16 -rotate-90" viewBox="0 0 54 54">
                      <circle
                        cx="27"
                        cy="27"
                        r={radius}
                        stroke="currentColor"
                        strokeWidth="5"
                        className="text-slate-200/90 dark:text-slate-700"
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

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-800 dark:text-slate-200">
                      Điểm Tổng Thể
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-black text-slate-900 dark:text-white tracking-tight leading-none tabular-nums">
                        {overallScore}
                      </span>
                      <span className="text-sm sm:text-base font-extrabold text-slate-600 dark:text-slate-400 tabular-nums">
                        /100
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <span
                    className={`inline-flex px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${colors.badgeClass}`}
                  >
                    {colors.badgeText}
                  </span>
                </div>

                <div className="w-full h-2.5 bg-slate-200/80 dark:bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${colors.barColor} rounded-full transition-all duration-700`}
                    style={{ width: `${Math.min(100, Math.max(0, overallScore))}%` }}
                  />
                </div>
              </div>

              {/* Right Side inside Score Box: Vertical Criteria Bars */}
              <div className="sm:col-span-7 sm:border-l-2 sm:border-slate-200/90 dark:sm:border-slate-700 sm:pl-5 space-y-2.5">
                {criteriaMetrics.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-2.5 h-2.5 rounded-xs shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        <span className="truncate font-bold text-slate-800 dark:text-slate-200">
                          {item.name}
                        </span>
                        <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 shrink-0 tabular-nums">
                          ({item.weight})
                        </span>
                      </div>
                      <span className="font-black text-slate-900 dark:text-white shrink-0 tabular-nums">
                        {item.score}/100
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-200/80 dark:bg-slate-700/70 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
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
        </div>
      </div>
    </div>
  );
};
