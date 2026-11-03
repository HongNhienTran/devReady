import React from 'react';
import { Card } from '@/components/ui/Card';
import { DashboardStats } from '@/types';

interface DashboardStatCardsProps {
  stats: DashboardStats | null;
  isLoading: boolean;
  onOpenZombieModal?: () => void;
  onNavigateAction?: (url: string) => void;
}

export const DashboardStatCards: React.FC<DashboardStatCardsProps> = ({
  stats,
  isLoading,
  onOpenZombieModal,
  onNavigateAction,
}) => {
  const atsTodo = (stats?.actionTodos || stats?.todos || []).find(
    (t) => t.id === 'low-ats-score-positions' || t.category === 'AI_PIPELINE'
  );
  const hasZombies = Boolean(stats?.totalZombieSessions && stats.totalZombieSessions > 0);

  // 1. Ứng viên Đăng ký
  const totalUsers = stats?.totalUsers ?? 0;
  const totalCandidates = stats?.totalCandidates ?? 0;
  const candidateRate = totalUsers > 0 ? (totalCandidates * 100.0) / totalUsers : 0;

  // 2. Tổng Phiên Phỏng vấn
  const totalInterviews = stats?.totalInterviews ?? 0;
  const completedInterviews = stats?.completedInterviews ?? 0;
  const completionRate = stats?.interviewCompletionRate ?? 0;

  // 3. Lượt Phân tích CV (ATS)
  const totalCvEvals = stats?.totalCvEvaluations ?? 0;
  const totalUploadedCvs = stats?.totalUploadedCvs ?? 0;
  const avgCvPerDoc = totalUploadedCvs > 0 ? (totalCvEvals / totalUploadedCvs).toFixed(1) : '0';
  const cvCoverageRate = totalUploadedCvs > 0 ? Math.min(100, Math.round((totalCvEvals * 100) / totalUploadedCvs)) : 100;

  // 4. Điểm Đánh giá Trung bình
  const avgScore = stats && stats.totalAssessedSessions > 0 ? stats.averageScore : 0;
  const getScoreTier = (score: number) => {
    if (score >= 85) {
      return {
        label: 'Xuất sắc',
        className: 'bg-emerald-50 text-emerald-700 border border-emerald-200/80',
      };
    }
    if (score >= 70) {
      return {
        label: 'Khá tốt',
        className: 'bg-blue-50 text-blue-700 border border-blue-200/80',
      };
    }
    if (score >= 50) {
      return {
        label: 'Đạt chuẩn',
        className: 'bg-slate-100 text-slate-700 border border-slate-200/80',
      };
    }
    return {
      label: 'Cần cải thiện',
      className: 'bg-amber-50 text-amber-700 border border-amber-200/80',
    };
  };
  const scoreTier = getScoreTier(avgScore);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Ô 1: Ứng viên Đăng ký */}
      <Card className="p-4 sm:p-5 bg-white border-2 border-slate-400 rounded-2xl shadow-2xs hover:border-black transition-all duration-200 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              Người dùng đã đăng ký
            </span>
          </div>

          {/* Metric */}
          <div className="mt-3.5 flex items-baseline">
            {isLoading ? (
              <span className="inline-block w-14 h-8 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <>
                <span className="text-3xl font-black text-slate-900 tracking-tight leading-none">
                  {totalCandidates}
                </span>
                <span className="text-sm font-medium text-slate-500 ml-1.5">
                  / {totalUsers} tài khoản đã xác thực
                </span>
              </>
            )}
          </div>
        </div>

      </Card>

      {/* Ô 2: Tổng Phiên Phỏng vấn */}
      <Card className="p-4 sm:p-5 bg-white border-2 border-blue-400 rounded-2xl shadow-2xs hover:border-blue-700 transition-all duration-200 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              Tổng phiên phỏng vấn
            </span>
          </div>

          {/* Metric */}
          <div className="mt-3.5 flex items-baseline">
            {isLoading ? (
              <span className="inline-block w-14 h-8 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <>
                <span className="text-3xl font-black text-slate-900 tracking-tight leading-none">
                  {completedInterviews}
                </span>
                <span className="text-sm font-medium text-slate-500 ml-1.5">
                  / {totalInterviews} phiên hoàn tất
                </span>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Ô 3: Lượt Phân tích CV (ATS) */}
      <Card className="p-4 sm:p-5 bg-white border-2 border-cyan-400 rounded-2xl shadow-2xs hover:border-cyan-600 transition-all duration-200 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              Lượt phân tích CV
            </span>
          </div>

          {/* Metric */}
          <div className="mt-3.5 flex items-baseline">
            {isLoading ? (
              <span className="inline-block w-14 h-8 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <>
                <span className="text-3xl font-black text-slate-900 tracking-tight leading-none">
                  {totalCvEvals}
                </span>
                <span className="text-sm font-medium text-slate-500 ml-1.5">
                  trên {totalUploadedCvs} hồ sơ CV
                </span>
              </>
            )}
          </div>
        </div>

        {/* Footer: Alert hoặc Progress */}
        {atsTodo && (<div className="mt-4 pt-1 flex flex-col justify-end min-h-[32px]">

          <div className="rounded-lg border border-amber-300 bg-amber-50/70 px-2.5 py-1.5 flex items-center justify-between text-xs">
            <span className="text-amber-950 font-medium truncate pr-2">
              {atsTodo.count ? `${atsTodo.count} vị trí khớp ATS thấp (<30%)` : '1 vị trí khớp ATS thấp (<30%)'}
            </span>
            <button
              type="button"
              onClick={() => onNavigateAction?.(atsTodo.actionUrl!)}
              className="text-blue-600 hover:text-blue-700 font-semibold whitespace-nowrap hover:underline cursor-pointer text-xs shrink-0"
            >
              Cập nhật JD
            </button>
          </div>

        </div>)}
      </Card>

      {/* Ô 4: Điểm Đánh giá Trung bình */}
      <Card className="p-4 sm:p-5 bg-white border-2 border-indigo-400 rounded-2xl shadow-2xs hover:border-indigo-700 transition-all duration-200 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-slate-700">
              Điểm đánh giá phỏng vấn
            </span>
          </div>

          {/* Metric */}
          <div className="mt-3.5 flex items-baseline">
            {isLoading ? (
              <span className="inline-block w-14 h-8 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <>
                <span className="text-3xl font-black text-slate-900 tracking-tight leading-none">
                  {avgScore.toFixed(1)}
                </span>
                <span className="text-sm font-medium text-slate-500 ml-1.5">
                  / 100
                </span>
              </>
            )}
          </div>
        </div>

        {/* Footer: Alert hoặc Progress */}
        {hasZombies && (
          <div className="mt-4 pt-1 flex flex-col justify-end min-h-[32px]">
            <div className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1.5 flex items-center justify-between text-xs">
              <span className="text-rose-900 font-medium truncate pr-2">
                {stats?.totalZombieSessions} phiên bị treo / quá hạn
              </span>
              <button
                type="button"
                onClick={onOpenZombieModal}
                className="text-rose-600 hover:text-rose-700 font-semibold whitespace-nowrap hover:underline cursor-pointer text-xs shrink-0"
              >
                Dọn dẹp
              </button>
            </div>

          </div>)}
      </Card>
    </div>
  );
};
