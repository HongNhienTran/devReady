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

  const overallScore = Math.round(report.overallScore || 0);
  const isLowScore = overallScore < 50 || report.recommendation === 'NO_HIRE';

  // SVG Ring calculation (radius 24, circumference ~150.8)
  const radius = 24;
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
      { name: 'Kiến thức chuyên môn', weight: '45%', score: techScore },
      { name: 'Giải quyết vấn đề', weight: '25%', score: probScore },
      { name: 'Giao tiếp & Lập luận', weight: '15%', score: commScore },
      { name: 'Độ tập trung', weight: '7.5%', score: focusScore },
      { name: 'Tác phong phỏng vấn', weight: '7.5%', score: attireScore },
    ]
    : [
      { name: 'Kiến thức chuyên môn', weight: '50%', score: techScore },
      { name: 'Giải quyết vấn đề', weight: '30%', score: probScore },
      { name: 'Giao tiếp & Lập luận', weight: '20%', score: commScore },
    ];

  return (
    <div className="space-y-4">
      {/* Top Breadcrumb */}
      <div>
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#234B8C] dark:text-slate-200 hover:text-[#1D4ED8] dark:hover:text-blue-400 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh mục phỏng vấn</span>
        </button>
      </div>

      {/* Main Scorecard Card */}
      <div className="rounded-2xl bg-[#F9FBFF] dark:bg-slate-900 border-2 border-[#ADCCF0] dark:border-slate-800 p-5 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Left Column: Title & Session Metadata */}
          <div className="lg:col-span-5 space-y-3.5">
            <div className="space-y-1.5">

              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#10233F] dark:text-slate-100 leading-snug">
                Kết quả phỏng vấn
              </h1>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#E6EFFB] dark:bg-slate-800 text-[#1E427A] dark:text-blue-300 border border-[#CFE0F6] dark:border-slate-700 text-xs font-semibold">
                {session?.position || 'Chung'}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#E6EFFB] dark:bg-slate-800 text-[#1E427A] dark:text-blue-300 border border-[#CFE0F6] dark:border-slate-700 text-xs font-semibold">
                {session?.level || 'Fresher'}
              </span>
              <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#EEF4FC] dark:bg-slate-800 text-[#435E85] dark:text-slate-300 border border-[#D7E4F5] dark:border-slate-700 text-xs font-medium">
                {isVideo ? 'Phỏng vấn Video Call' : 'Phỏng vấn Văn bản'}
              </span>
            </div>
          </div>

          {/* Right Column: Overall Score + Direct Criteria Breakdown (Touch-accessible, no hover tooltip) */}
          <div className="lg:col-span-7 rounded-xl bg-[#EBF1FF] dark:bg-slate-800/50 border border-[#ADCCF0] dark:border-slate-800 p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
              {/* Circular Gauge & Overall Score */}
              <div className="sm:col-span-5 flex items-center gap-3.5 sm:border-r sm:border-[#D4E2F4] dark:sm:border-slate-700 sm:pr-4">
                <div className="relative w-16 h-16 shrink-0 flex items-center justify-center">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 58 58">
                    <circle
                      cx="29"
                      cy="29"
                      r={radius}
                      stroke="currentColor"
                      strokeWidth="5"
                      className="text-[#ADCCF0] dark:text-slate-700"
                      fill="transparent"
                    />
                    <circle
                      cx="29"
                      cy="29"
                      r={radius}
                      stroke="currentColor"
                      strokeWidth="5"
                      className={`${isLowScore ? 'text-[#B97832]' : 'text-[#2563EB]'
                        } transition-all duration-700 ease-out`}
                      fill="transparent"
                      strokeDasharray={circumference}
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                    />
                  </svg>
                </div>

                <div className="min-w-0 space-y-0.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#556D8C] dark:text-slate-400">
                    Điểm tổng thể
                  </div>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl sm:text-4xl font-bold text-[#10233F] dark:text-white tabular-nums leading-none">
                      {overallScore}
                    </span>
                    <span className="text-sm font-medium text-[#556D8C] dark:text-slate-400 tabular-nums">
                      /100
                    </span>
                  </div>
                </div>
              </div>

              {/* Direct Criteria Bars */}
              <div className="sm:col-span-7 space-y-2.5">
                {criteriaMetrics.map((item, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="truncate font-medium text-[#1F3352] dark:text-slate-200">
                          {item.name}
                        </span>
                        <span className="text-[11px] font-medium text-[#556D8C] dark:text-slate-400 shrink-0 tabular-nums">
                          ({item.weight})
                        </span>
                      </div>
                      <span className="font-semibold text-[#10233F] dark:text-white shrink-0 tabular-nums">
                        {item.score}/100
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#ADCCF0] dark:bg-slate-700/70 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#3B76E8] transition-all duration-300"
                        style={{ width: `${Math.min(100, Math.max(0, item.score))}%` }}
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
