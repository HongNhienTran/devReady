import React from 'react';
import { Link } from 'react-router-dom';
import { InterviewReport, InterviewSession } from '@/types';
import { ArrowRight } from 'lucide-react';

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
      weight: isVideo ? '40%' : '45%',
      score: Math.round(report.technicalScore || 0),
      barColor: 'bg-blue-500',
    },
    {
      title: 'Giải quyết vấn đề',
      weight: isVideo ? '20%' : '25%',
      score: Math.round(report.problemSolvingScore || 0),
      barColor: 'bg-indigo-500',
    },
    {
      title: 'Giao tiếp & Lập luận',
      weight: isVideo ? '15%' : '15%',
      score: Math.round(report.communicationScore || 0),
      barColor: 'bg-emerald-500',
    },
    {
      title: 'Độ tương thích CV',
      weight: isVideo ? '10%' : '15%',
      score: Math.round(report.cvScore || 80),
      barColor: 'bg-amber-500',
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
      <div className={`grid grid-cols-2 ${isVideo ? 'lg:grid-cols-6' : 'lg:grid-cols-4'} gap-4`}>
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

      {/* CV Match Insight Card */}
      {report.cvScore !== undefined && report.cvScore !== null && (
        <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2.5">
              <span className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                Độ tương thích CV & Kết quả phỏng vấn
              </span>
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                {Math.round(report.cvScore)}/100
              </span>
            </div>
            <p className="text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
              {report.cvMatchDetails ||
                'Hồ sơ CV của bạn đã được đối chiếu cùng nội dung trả lời phỏng vấn để đánh giá sự nhất quán giữa năng lực thực tế và thông tin tự khai.'}
            </p>
          </div>

          <Link
            to="/resume"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-blue-600 dark:text-blue-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 transition shrink-0"
          >
            <span>Tối ưu CV trong Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}
    </div>
  );
};
