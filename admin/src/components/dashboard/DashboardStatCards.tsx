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

  // 2. Tổng Phiên Phỏng vấn
  const totalInterviews = stats?.totalInterviews ?? 0;
  const completedInterviews = stats?.completedInterviews ?? 0;

  // 3. Lượt Phân tích CV (ATS)
  const totalCvEvals = stats?.totalCvEvaluations ?? 0;
  const totalUploadedCvs = stats?.totalUploadedCvs ?? 0;

  // 4. Điểm Đánh giá Trung bình
  const avgScore = stats && stats.totalAssessedSessions > 0 ? stats.averageScore : 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* Ô 1: Ứng viên Đăng ký */}
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Người dùng đã đăng ký
            </span>
          </div>

          <div className="mt-2 flex items-baseline">
            {isLoading ? (
              <span className="inline-block w-14 h-7 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <>
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
                  {totalCandidates}
                </span>
                <span className="text-xs font-medium text-slate-500 ml-1.5">
                  / {totalUsers} tài khoản đã xác thực
                </span>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Ô 2: Tổng Phiên Phỏng vấn */}
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Tổng phiên phỏng vấn
            </span>
          </div>

          <div className="mt-2 flex items-baseline">
            {isLoading ? (
              <span className="inline-block w-14 h-7 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <>
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
                  {completedInterviews}
                </span>
                <span className="text-xs font-medium text-slate-500 ml-1.5">
                  / {totalInterviews} phiên hoàn tất
                </span>
              </>
            )}
          </div>
        </div>
      </Card>

      {/* Ô 3: Lượt Phân tích CV (ATS) */}
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Lượt phân tích CV
            </span>
          </div>

          <div className="mt-2 flex items-baseline">
            {isLoading ? (
              <span className="inline-block w-14 h-7 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <>
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
                  {totalCvEvals}
                </span>
                <span className="text-xs font-medium text-slate-500 ml-1.5">
                  trên {totalUploadedCvs} hồ sơ CV
                </span>
              </>
            )}
          </div>
        </div>

        {/* Footer: Alert hoặc Progress */}
        {atsTodo && (<div className="mt-2.5 flex flex-col justify-end">

          <div className="rounded-lg border border-amber-300 bg-amber-50/70 px-2.5 py-1 flex items-center justify-between text-xs">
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
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Điểm đánh giá phỏng vấn
            </span>
          </div>

          <div className="mt-2 flex items-baseline">
            {isLoading ? (
              <span className="inline-block w-14 h-7 bg-slate-100 rounded-lg animate-pulse" />
            ) : (
              <>
                <span className="text-2xl font-extrabold text-slate-900 tracking-tight leading-none">
                  {avgScore.toFixed(1)}
                </span>
                <span className="text-xs font-medium text-slate-500 ml-1.5">
                  / 100
                </span>
              </>
            )}
          </div>
        </div>

        {/* Footer: Alert hoặc Progress */}
        {hasZombies && (
          <div className="mt-2.5 flex flex-col justify-end">
            <div className="rounded-lg border border-rose-200 bg-rose-50/70 px-2.5 py-1 flex items-center justify-between text-xs">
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
