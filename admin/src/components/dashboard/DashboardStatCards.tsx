import React from 'react';
import { Users, Video, FileText, Award } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { DashboardStats } from '@/types';

interface DashboardStatCardsProps {
  stats: DashboardStats | null;
  isLoading: boolean;
}

export const DashboardStatCards: React.FC<DashboardStatCardsProps> = ({
  stats,
  isLoading,
}) => {
  const statCards = [
    {
      title: 'Tổng số Ứng viên',
      value: stats?.totalCandidates ?? 0,
      subValue: `Trên tổng số ${stats?.totalUsers ?? 0} tài khoản`,
      icon: Users,
    },
    {
      title: 'Phiên Phỏng vấn',
      value: stats?.totalInterviews ?? 0,
      subValue: `${stats?.completedInterviews ?? 0} phiên hoàn thành đánh giá`,
      icon: Video,
    },
    {
      title: 'Lượt Phân tích CV',
      value: stats?.totalCvEvaluations ?? 0,
      subValue: 'Hồ sơ đã quét qua hệ thống',
      icon: FileText,
    },
    {
      title: 'Điểm Phỏng vấn Trung bình',
      value: stats ? `${stats.averageScore.toFixed(1)} / 100` : '0.0 / 100',
      subValue: 'Thang điểm đánh giá chuẩn',
      icon: Award,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {statCards.map((stat, idx) => {
        const Icon = stat.icon;
        return (
          <Card
            key={idx}
            className="p-5 bg-white border-slate-200/90 shadow-2xs hover:border-slate-300 transition-all duration-200"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                {stat.title}
              </span>
              <Icon className="w-4.5 h-4.5 text-slate-400" />
            </div>

            <div className="mt-3">
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                {isLoading ? (
                  <span className="inline-block w-14 h-7 bg-slate-100 rounded-lg animate-pulse" />
                ) : (
                  stat.value
                )}
              </h3>
              <p className="text-[11.5px] font-medium text-slate-500 mt-1">
                {stat.subValue}
              </p>
            </div>
          </Card>
        );
      })}
    </div>
  );
};
