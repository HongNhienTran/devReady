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
      title: 'Ứng viên Đăng ký (Unique Candidates)',
      value: stats?.totalCandidates ?? 0,
      subValue: `${stats?.totalCandidates ?? 0} ứng viên / ${stats?.totalUsers ?? 0} tài khoản`,
      icon: Users,
    },
    {
      title: 'Tổng Phiên Phỏng vấn',
      value: stats?.totalInterviews ?? 0,
      subValue: `Hoàn tất: ${stats?.interviewCompletionRate?.toFixed(1) ?? '0.0'}% (${stats?.completedInterviews ?? 0}/${stats?.totalInterviews ?? 0} phiên)`,
      icon: Video,
    },
    {
      title: 'Lượt Phân tích CV (ATS)',
      value: stats?.totalCvEvaluations ?? 0,
      subValue: `${stats?.totalCvEvaluations ?? 0} lượt phân tích trên ${stats?.totalUploadedCvs ?? 0} hồ sơ CV`,
      icon: FileText,
    },
    {
      title: 'Điểm Đánh giá Trung bình',
      value: stats && stats.totalAssessedSessions > 0 ? `${stats.averageScore.toFixed(1)} / 100` : '0.0 / 100',
      subValue: `Tổng hợp từ ${stats?.totalAssessedSessions ?? 0} phiên có điểm`,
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
