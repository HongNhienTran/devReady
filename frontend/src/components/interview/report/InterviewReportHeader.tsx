import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw, Briefcase, Award, Printer } from 'lucide-react';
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

  const getRecommendationBadge = (rec: string) => {
    switch (rec) {
      case 'STRONG_HIRE':
        return {
          label: 'Tuyển Dụng Xuất Sắc (Strong Hire)',
          className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
        };
      case 'HIRE':
        return {
          label: 'Đạt Yêu Cầu Tuyển Dụng (Hire)',
          className: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200 dark:border-blue-800',
        };
      case 'TRAIN_MORE':
        return {
          label: 'Cần Đào Tạo Thêm (Train More)',
          className: 'bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        };
      default:
        return {
          label: 'Chưa Đạt Yêu Cầu (No Hire)',
          className: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-200 dark:border-rose-800',
        };
    }
  };

  const badgeInfo = getRecommendationBadge(report.recommendation);
  const formattedDate = report.evaluatedAt
    ? new Date(report.evaluatedAt).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      })
    : 'Gần đây';

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh mục phỏng vấn</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700 transition cursor-pointer shadow-2xs"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In / Lưu Báo Cáo</span>
          </button>
          <Link
            to="/interview"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 shadow-2xs transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Luyện Tập Lại</span>
          </Link>
        </div>
      </div>

      {/* Main Scorecard Banner (Clean SaaS layout) */}
      <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          
          {/* Left Column: Information & Summary (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border ${badgeInfo.className}`}>
                {badgeInfo.label}
              </span>
              <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                Ngày đánh giá: <strong className="text-slate-700 dark:text-slate-200">{formattedDate}</strong>
              </span>
            </div>

            <div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                Báo Cáo Tổng Kết Năng Lực Phỏng Vấn
              </h1>
              <p className="text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300 mt-1.5">
                Đánh giá năng lực toàn diện và mức độ sẵn sàng ứng tuyển theo tiêu chuẩn doanh nghiệp
              </p>
            </div>

            <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed max-w-2xl">
              {report.overallSummary ||
                `Ứng viên đã hoàn thành buổi phỏng vấn đánh giá năng lực cho vị trí ${session?.position || 'Developer'} (${session?.level || 'Junior'}).`}
            </p>

            {/* Target Meta Chips */}
            <div className="pt-1 flex flex-wrap gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <Briefcase className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                <span>Vị trí: <strong className="font-bold text-slate-900 dark:text-white">{session?.position || 'Chung'}</strong></span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>Cấp bậc: <strong className="font-bold text-slate-900 dark:text-white">{session?.level || 'Fresher'}</strong></span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
                <span>Hình thức: <strong className="font-bold text-slate-900 dark:text-white">{session?.mode === 'VIDEO_CALL' ? 'Phỏng vấn Video' : 'Phỏng vấn Văn bản'}</strong></span>
              </span>
            </div>
          </div>

          {/* Right Column: Overall Score Box (4 cols) */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 sm:p-8 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-700/60 text-center space-y-2">
            <span className="text-xs sm:text-sm uppercase font-bold tracking-wider text-slate-500 dark:text-slate-400">
              Điểm Tổng Thể
            </span>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-5xl sm:text-6xl lg:text-7xl font-black text-blue-600 dark:text-blue-400 tracking-tight">
                {Math.round(report.overallScore)}
              </span>
              <span className="text-xl sm:text-2xl font-bold text-slate-400">/ 100</span>
            </div>
            <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 pt-1">
              Thang điểm 100 tổng hợp theo năng lực
            </p>
          </div>

        </div>
      </div>
    </div>
  );
};
