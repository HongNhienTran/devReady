import React, { useEffect, useState, useCallback } from 'react';
import { Button } from '@/components/ui/Button';
import { adminDashboardService } from '@/services/adminDashboardService';
import { DashboardStats } from '@/types';
import { DashboardStatCards } from '@/components/dashboard/DashboardStatCards';
import { DashboardActivityTrendChart } from '@/components/dashboard/DashboardActivityTrendChart';
import { DashboardScoreSpectrumChart } from '@/components/dashboard/DashboardScoreSpectrumChart';
import { DashboardRoleAndCompetencySection } from '@/components/dashboard/DashboardRoleAndCompetencySection';
import { DashboardRecentActivitySection } from '@/components/dashboard/DashboardRecentActivitySection';
import { ZombieCleanupModal } from '@/components/dashboard/ZombieCleanupModal';
import { AlertTriangle, Paintbrush } from 'lucide-react';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isZombieModalOpen, setIsZombieModalOpen] = useState(false);

  const fetchStats = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await adminDashboardService.getDashboardStats();
      if (res.data) {
        setStats(res.data);
      }
    } catch (err: any) {
      setError(err?.message || 'Không thể tải số liệu thống kê từ máy chủ.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const hasZombies = Boolean(stats?.totalZombieSessions && stats.totalZombieSessions > 0);

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Cảnh báo Phiên phỏng vấn bị treo (Chỉ hiển thị khi có phiên treo) */}
      {hasZombies && (
        <div className="p-4 rounded-2xl bg-amber-50/90 border border-amber-200/90 text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center shrink-0 text-amber-600 border border-amber-200">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm text-amber-900">
                  Phát hiện {stats?.totalZombieSessions} phiên phỏng vấn bị treo / quá hạn
                </h3>
              </div>

            </div>
          </div>

          <Button
            variant="danger"
            size="sm"
            onClick={() => setIsZombieModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
          >
            <span className="inline-flex gap-2"><Paintbrush className="w-3.5 h-3.5 shrink-0" />Dọn dẹp</span>

          </Button>
        </div>
      )}

      {/* Error notification if any */}
      {error && (
        <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
          <span>{error}</span>
          <Button variant="danger" size="sm" onClick={() => fetchStats()}>
            Thử lại
          </Button>
        </div>
      )}

      {/* Giao diện Tổng quan Dashboard Chuẩn */}
      <div className="space-y-5">
        {/* Row 1: 4 Essential KPI Metric Cards */}
        <DashboardStatCards stats={stats} isLoading={isLoading} />

        {/* Row 2: Primary Interactive Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <DashboardActivityTrendChart stats={stats} />
          <DashboardScoreSpectrumChart stats={stats} />
        </div>

        {/* Row 3: Target Roles & Core Competencies */}
        <DashboardRoleAndCompetencySection stats={stats} />

        {/* Row 4: System Resources & Recent Activity */}
        <DashboardRecentActivitySection stats={stats} />
      </div>

      {/* Modal dọn dẹp các phiên bị treo */}
      <ZombieCleanupModal
        isOpen={isZombieModalOpen}
        onClose={() => setIsZombieModalOpen(false)}
        zombieSessions={stats?.zombieSessions || []}
        onSuccess={fetchStats}
      />
    </div>
  );
};
