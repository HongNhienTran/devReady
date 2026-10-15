import React from 'react';
import { Link } from 'react-router-dom';
import { InterviewReport, InterviewSession } from '@/types';
import { ArrowRight, FileText } from 'lucide-react';

interface InterviewPillarsBreakdownProps {
  report: InterviewReport;
  session: InterviewSession | null;
}

export const InterviewPillarsBreakdown: React.FC<InterviewPillarsBreakdownProps> = ({
  report,
  session,
}) => {
  const isVideo = session?.mode === 'VIDEO_CALL';

  const pillars = [
    {
      title: 'Kiến thức chuyên môn',
      weight: isVideo ? '45%' : '50%',
      score: Math.round(report.technicalScore || 0),
      barColor: 'bg-blue-500',
    },
    {
      title: 'Giải quyết vấn đề',
      weight: isVideo ? '25%' : '30%',
      score: Math.round(report.problemSolvingScore || 0),
      barColor: 'bg-indigo-500',
    },
    {
      title: 'Giao tiếp & Lập luận',
      weight: isVideo ? '15%' : '20%',
      score: Math.round(report.communicationScore || 0),
      barColor: 'bg-emerald-500',
    },
  ];

  if (isVideo) {
    pillars.push(
      {
        title: 'Độ tập trung',
        weight: '7.5%',
        score: Math.round(report.focusScore || 0),
        barColor: 'bg-cyan-500',
      },
      {
        title: 'Tác phong phỏng vấn',
        weight: '7.5%',
        score: Math.round(report.attireScore || 0),
        barColor: 'bg-purple-500',
      }
    );
  }

  return (
    <div className="space-y-4">
      {/* Pillars Grid */}
      <div className={`grid grid-cols-1 sm:grid-cols-2 ${isVideo ? 'lg:grid-cols-5' : 'lg:grid-cols-3'} gap-4`}>
        {pillars.map((pillar, idx) => (
          <div
            key={idx}
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-black dark:border-slate-600 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 block truncate">
                {pillar.title}
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
                {pillar.weight}
              </span>
            </div>
            <div className="flex items-baseline gap-1 text-slate-900 dark:text-white">
              <span className="text-2xl sm:text-3xl lg:text-4xl font-extrabold">
                {pillar.score}
              </span>
              <span className="text-xs sm:text-sm font-semibold text-slate-400">
                /100
              </span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${pillar.barColor} rounded-full transition-all duration-500`}
                style={{ width: `${pillar.score}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* CV Reference Context Card (Option 2: Tham chiếu bối cảnh, độc lập với điểm phỏng vấn) */}
      {report.cvScore !== undefined && report.cvScore !== null && (
        <div className="p-6 rounded-2xl bg-slate-50/80 dark:bg-slate-800/60 border border-black dark:border-slate-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 text-blue-700 dark:text-blue-400">
                <FileText className="w-4 h-4 shrink-0" />
                <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Hồ sơ CV
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                Điểm: {Math.round(report.cvScore)}/100
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0 flex-wrap">
            {report.cvAnalysisId && (
              <Link
                to={`/resume/report/${report.cvAnalysisId}`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                <span>Xem chi tiết ATS</span>
              </Link>
            )}
            <Link
              to={report.cvId || session?.cvId ? `/resume/editor/${report.cvId || session?.cvId}` : '/resume'}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition shrink-0 cursor-pointer"
            >
              <span>Tối ưu CV trong Studio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};
