import React from 'react';
import { ArrowLeft, AlertCircle, Edit3, Mic } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CvAnalysisResult } from '@/services/resumeService';
import { formatPositionToVietnamese } from '@/utils/positionUtils';

interface ResumeReportHeaderProps {
  report: CvAnalysisResult;
  onOpenStudio: () => void;
}

export const ResumeReportHeader: React.FC<ResumeReportHeaderProps> = ({
  report,
  onOpenStudio,
}) => {
  const navigate = useNavigate();

  const overallScore = Math.min(100, Math.max(0, Math.round(Number(report?.overallScore) || 0)));
  const formatScore = Math.min(100, Math.max(0, Math.round(Number(report?.formatScore) || 85)));
  const experienceScore = Math.min(100, Math.max(0, Math.round(Number(report?.experienceScore) || 75)));
  const impactScore = Math.min(100, Math.max(0, Math.round(Number(report?.impactScore) || 70)));
  const hasSkillsScore = report?.skillsScore !== null && report?.skillsScore !== undefined;
  const skillsScore = hasSkillsScore
    ? Math.min(100, Math.max(0, Math.round(Number(report?.skillsScore))))
    : null;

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

  const getScoreColors = (score: number) => {
    if (score < 70) {
      return {
        strokeColor: 'text-rose-500',
        barColor: 'bg-rose-500',
        badgeText: 'Cần tối ưu thêm',
        badgeClass: 'bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
        boxBg: 'color-mix(in srgb, #f43f5e 3.5%, white)',
        borderColor: 'border-rose-200/90 border-b-rose-300/90 dark:border-rose-800',
      };
    }
    if (score >= 85) {
      return {
        strokeColor: 'text-emerald-500',
        barColor: 'bg-emerald-500',
        badgeText: 'Đạt chuẩn ATS cao',
        badgeClass: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        boxBg: 'color-mix(in srgb, #10b981 3.5%, white)',
        borderColor: 'border-emerald-200/90 border-b-emerald-300/90 dark:border-emerald-800',
      };
    }
    return {
      strokeColor: 'text-blue-500',
      barColor: 'bg-blue-500',
      badgeText: 'Khá - Đạt ngưỡng tốt',
      badgeClass: 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
      boxBg: 'color-mix(in srgb, #3b82f6 3.5%, white)',
      borderColor: 'border-blue-200/90 border-b-blue-300/90 dark:border-blue-800',
    };
  };

  const colors = getScoreColors(overallScore);

  const radius = 22;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.min(100, Math.max(0, overallScore)) / 100) * circumference;

  const contentScore = Math.min(100, Math.max(0, Math.round(experienceScore * 0.5 + impactScore * 0.5)));
  const styleScore = Math.min(100, Math.max(0, Math.round(impactScore * 0.55 + overallScore * 0.45)));
  const sectionsScore = Math.min(100, Math.max(0, Math.round(formatScore * 0.45 + 50)));

  const criteriaMetrics = [
    { name: 'Nội dung & Tác động', score: contentScore, color: '#2563EB' },
    { name: 'Định dạng chuẩn ATS', score: formatScore, color: '#F97316' },
    { name: 'Phong cách Google XYZ', score: styleScore, color: '#6366F1' },
    { name: 'Độ đầy đủ các mục', score: sectionsScore, color: '#EF4444' },
    ...(skillsScore !== null ? [{ name: 'Tương thích kỹ năng JD', score: skillsScore, color: '#06B6D4' }] : []),
  ];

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
    <div className="space-y-6">
      {/* Top Breadcrumb */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/resume')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-200 hover:text-blue-700 dark:hover:text-blue-400 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại trang Đánh Giá CV</span>
        </button>
      </div>

      {/* Main Scorecard Header: Title + Meta + Actions (Left) & Overall ATS Score Box (Right) */}
      <div className="py-2">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: Title, Meta Chips & Action Buttons (7 cols) */}
          <div className="lg:col-span-7 space-y-5">
            <div>
              <h1 className="py-1.5 text-4xl sm:text-5xl lg:text-[48px] font-black tracking-wide text-[#0F172A] dark:text-white drop-shadow-[0_2px_8px_rgba(15,23,42,0.10)] leading-[1.3]">
                KẾT QUẢ ĐÁNH GIÁ CV
              </h1>
              <div className="mt-2 h-1.5 w-24 rounded-full bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-blue-400" />
            </div>

            {/* Target Meta Chips */}
            <div className="pt-1 flex flex-wrap gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-normal">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 shadow-2xs">
                <span>{formatPositionToVietnamese(report.targetPosition)}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 shadow-2xs">
                <span>{report.targetLevel || 'Fresher'}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/85 dark:bg-slate-800/80 border border-slate-300/80 dark:border-slate-700 shadow-2xs">
                <span>Đánh giá lúc: {formattedDate}</span>
              </span>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={onOpenStudio}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
                <span>Chỉnh sửa CV (AI Studio)</span>
              </button>

              <button
                type="button"
                onClick={handleGoToInterview}
                className="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold border border-slate-300/90 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700/80 transition shadow-2xs flex items-center gap-2 cursor-pointer"
              >
                <Mic className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Luyện phỏng vấn ngay</span>
              </button>
            </div>
          </div>

          {/* Right Column: Overall ATS Score Box (5 cols) */}
          <div
            style={{ backgroundColor: colors.boxBg }}
            className={`lg:col-span-5 relative p-5 sm:p-6 rounded-2xl border border-b-[3px] ${colors.borderColor} shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] hover:shadow-[0_18px_36px_-6px_rgba(15,23,42,0.13),0_8px_16px_-4px_rgba(15,23,42,0.07)] dark:shadow-none transition-all duration-200 space-y-3.5`}
          >
            {/* Info Tooltip at Top Right */}
            <div className="absolute top-3.5 right-3.5 sm:top-4 sm:right-4 group z-30">
              <button
                type="button"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-600 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-white/60 dark:hover:bg-slate-700/60 transition cursor-help focus:outline-none"
                title="Xem chi tiết các trục đánh giá ATS"
                aria-label="Xem chi tiết các trục đánh giá ATS"
              >
                <AlertCircle className="w-4 h-4" />
              </button>

              <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 shadow-xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50 pointer-events-none space-y-2">
                <div className="absolute -top-1.5 right-3.5 w-3 h-3 bg-white dark:bg-slate-900 border-t border-l border-slate-200/90 dark:border-slate-700 rotate-45" />
                <div className="space-y-2">
                  {criteriaMetrics.map((item, idx) => (
                    <div key={idx} className="p-1.5 rounded-xl">
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="truncate font-semibold text-slate-800 dark:text-slate-200">{item.name}</span>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white shrink-0 ml-2">{item.score}/100</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-700/60 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${Math.min(100, Math.max(0, item.score))}%`, backgroundColor: item.color }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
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

              <div className="flex-1 min-w-0 space-y-1.5">
                <div className="flex items-center gap-2 flex-wrap pr-6">
                  <span className="text-base sm:text-lg font-extrabold tracking-wider uppercase text-slate-800 dark:text-slate-200">
                    Điểm Chuẩn ATS
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${colors.badgeClass}`}>
                    {colors.badgeText}
                  </span>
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

            <div className="w-full h-2.5 bg-slate-200/70 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full ${colors.barColor} rounded-full transition-all duration-700`}
                style={{ width: `${Math.min(100, Math.max(0, overallScore))}%` }}
              />
            </div>

            {!hasSkillsScore && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight">
                * Điểm chuẩn hóa từ Định dạng, Kinh nghiệm và Tác động (chưa tính điểm Kỹ năng do chưa nhập JD).
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
