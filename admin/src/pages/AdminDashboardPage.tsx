import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { adminDashboardService } from '@/services/adminDashboardService';
import { DashboardStats } from '@/types';
import { DashboardStatCards } from '@/components/dashboard/DashboardStatCards';
import { DashboardActivityTrendChart } from '@/components/dashboard/DashboardActivityTrendChart';
import { DashboardScoreSpectrumChart } from '@/components/dashboard/DashboardScoreSpectrumChart';
import { DashboardRoleAndCompetencySection } from '@/components/dashboard/DashboardRoleAndCompetencySection';
import { DashboardRecentActivitySection } from '@/components/dashboard/DashboardRecentActivitySection';
import { ZombieCleanupModal } from '@/components/dashboard/ZombieCleanupModal';

export const AdminDashboardPage: React.FC = () => {
  const navigate = useNavigate();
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

  return (
    <div className="space-y-5 animate-fadeIn">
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
        {/* Row 1: 4 Essential KPI Metric Cards (tích hợp cảnh báo ATS & Zombie trực tiếp dưới ô tương ứng) */}
        <DashboardStatCards
          stats={stats}
          isLoading={isLoading}
          onOpenZombieModal={() => setIsZombieModalOpen(true)}
          onNavigateAction={(url) => navigate(url)}
        />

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
