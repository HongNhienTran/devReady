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
            className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-2xs space-y-2.5"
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
        <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-50/60 via-slate-50 to-blue-50/50 dark:from-slate-800/80 dark:via-slate-900 dark:to-slate-800/60 border border-amber-200/60 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 text-amber-700 dark:text-amber-400">
                <FileText className="w-4 h-4 shrink-0" />
                <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                  Hồ sơ CV tham chiếu (Dữ liệu nền cá nhân hóa)
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-100/80 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300/80 dark:border-amber-800">
                Điểm ATS: {Math.round(report.cvScore)}/100
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-700 text-slate-600 dark:text-slate-300">
                Tham chiếu độc lập
              </span>
            </div>
            <div className="text-xs sm:text-sm font-medium text-slate-600 dark:text-slate-300 leading-relaxed space-y-1">
              {report.cvMatchDetails && (
                <div className="font-semibold text-slate-700 dark:text-slate-200">
                  {report.cvMatchDetails}
                </div>
              )}
              <p>
                Dữ liệu dự án và kỹ năng từ CV này được AI phân tích để thiết kế các câu hỏi thực chiến cá nhân hóa. Điểm số phỏng vấn bên trên phản ánh 100% năng lực thể hiện trực tiếp trong phiên phỏng vấn.
              </p>
            </div>
          </div>

          <Link
            to="/resume"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 transition shadow-xs shrink-0 cursor-pointer"
          >
            <span>Tối ưu CV trong Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
};
