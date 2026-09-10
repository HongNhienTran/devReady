import React from 'react';
import { Card } from '@/components/ui/Card';
import { DashboardStats } from '@/types';

interface DashboardRoleAndCompetencySectionProps {
  stats: DashboardStats | null;
}

export const DashboardRoleAndCompetencySection: React.FC<DashboardRoleAndCompetencySectionProps> = ({
  stats,
}) => {
  const competencies = [
    { name: 'Kiến thức Chuyên môn Kỹ thuật', score: 76 },
    { name: 'Tư duy & Giải quyết Vấn đề', score: 68 },
    { name: 'Kỹ năng Giao tiếp & Phản xạ', score: 74 },
    { name: 'Thuật toán & Tối ưu Code', score: 65 },
    { name: 'Thái độ & Tác phong Phỏng vấn', score: 82 },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Role Distribution Chart (6 cols) */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900">
            Phân bố Vị trí Ứng tuyển
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Các vị trí kỹ thuật được ứng viên lựa chọn phỏng vấn nhiều nhất
          </p>
        </div>

        {!stats?.roleDistribution || Object.keys(stats.roleDistribution).length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Đang tải dữ liệu vị trí ứng tuyển...
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {Object.entries(stats.roleDistribution).map(([role, count]) => {
              const total = stats.totalInterviews || 1;
              const percentage = Math.min(Math.round((count / total) * 100), 100);
              return (
                <div key={role} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-semibold">
                    <span className="text-slate-800">{role}</span>
                    <span className="text-blue-600 font-bold">
                      {count} phiên ({percentage}%)
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full bg-blue-600 rounded-full transition-all duration-500"
                      style={{ width: `${Math.max(percentage, 6)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* Core Competencies Performance (6 cols) */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900">
            Đánh giá 5 Khía cạnh Kỹ năng Cốt lõi
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Thang điểm trung bình ghi nhận trên các tiêu chí phỏng vấn
          </p>
        </div>

        <div className="space-y-3.5 pt-1">
          {competencies.map((comp, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700">{comp.name}</span>
                <span className="text-slate-900 font-bold">{comp.score} / 100</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-500"
                  style={{ width: `${comp.score}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};
