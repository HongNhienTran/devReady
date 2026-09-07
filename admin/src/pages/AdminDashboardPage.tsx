import React, { useEffect, useState, useCallback } from 'react';
import {
  Users,
  Video,
  FileText,
  Award,
  Clock,
  RefreshCw,
  CheckCircle2,
  Sparkles,
  Layers,
  HelpCircle,
  TrendingUp,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminDashboardService } from '@/services/adminDashboardService';
import { DashboardStats } from '@/types';

export const AdminDashboardPage: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = useCallback(async (showRefreshing = false) => {
    if (showRefreshing) setIsRefreshing(true);
    else setIsLoading(true);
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
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const statCards = [
    {
      title: 'Tổng số Ứng viên',
      value: stats?.totalCandidates ?? 0,
      subValue: `Trên tổng số ${stats?.totalUsers ?? 0} tài khoản`,
      icon: Users,
      gradient: 'from-blue-600/20 via-indigo-600/10 to-transparent',
      borderColor: 'border-blue-500/30',
      iconColor: 'text-blue-400 bg-blue-500/10 border-blue-500/20',
      badge: 'Đang hoạt động',
      badgeVariant: 'primary' as const,
    },
    {
      title: 'Phiên Phỏng vấn AI',
      value: stats?.totalInterviews ?? 0,
      subValue: `${stats?.completedInterviews ?? 0} phiên đã hoàn tất đánh giá`,
      icon: Video,
      gradient: 'from-purple-600/20 via-pink-600/10 to-transparent',
      borderColor: 'border-purple-500/30',
      iconColor: 'text-purple-400 bg-purple-500/10 border-purple-500/20',
      badge: '100% Tự động',
      badgeVariant: 'warning' as const,
    },
    {
      title: 'Lượt Phân tích CV ATS',
      value: stats?.totalCvEvaluations ?? 0,
      subValue: 'Hồ sơ đã quét qua AI ATS',
      icon: FileText,
      gradient: 'from-sky-600/20 via-cyan-600/10 to-transparent',
      borderColor: 'border-sky-500/30',
      iconColor: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
      badge: 'AI Gemini ATS',
      badgeVariant: 'neutral' as const,
    },
    {
      title: 'Điểm Phỏng vấn TB',
      value: stats ? `${stats.averageScore.toFixed(1)} / 100` : '0 / 100',
      subValue: stats && stats.averageScore >= 60 ? 'Mức độ đạt chuẩn: Khá tốt' : 'Cần rèn luyện thêm',
      icon: Award,
      gradient: 'from-amber-600/20 via-orange-600/10 to-transparent',
      borderColor: 'border-amber-500/30',
      iconColor: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
      badge: stats && stats.averageScore >= 50 ? 'Đạt trung bình' : 'Đang cải thiện',
      badgeVariant: 'success' as const,
    },
  ];

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Tổng quan Hệ thống
            </h1>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-500/15 text-brand-500 border border-brand-500/30">
              LIVE DATA
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Dữ liệu thời gian thực từ cơ sở dữ liệu PostgreSQL & AI Interview Engine
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800/60 shadow-2xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Máy chủ Backend Online
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => fetchStats(true)}
            isLoading={isRefreshing}
            leftIcon={<RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />}
          >
            Làm mới
          </Button>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-sm flex items-center justify-between">
          <span>{error}</span>
          <Button variant="danger" size="sm" onClick={() => fetchStats()}>
            Thử lại
          </Button>
        </div>
      )}

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <Card
              key={idx}
              hoverEffect
              className={`relative overflow-hidden bg-gradient-to-br ${stat.gradient} border ${stat.borderColor} transition-all duration-300`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {stat.title}
                </span>
                <Badge variant={stat.badgeVariant}>{stat.badge}</Badge>
              </div>

              <div className="mt-4 flex items-baseline justify-between">
                <div className="space-y-1">
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
                    {isLoading ? (
                      <span className="inline-block w-16 h-8 bg-slate-800/50 rounded-lg animate-pulse" />
                    ) : (
                      stat.value
                    )}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    {stat.subValue}
                  </p>
                </div>
                <div className={`p-3 rounded-2xl border ${stat.iconColor} shrink-0`}>
                  <Icon className="w-5 h-5" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* 2-Column Section: Role Distribution & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Role Distribution (7 cols) */}
        <div className="lg:col-span-7 space-y-4">
          <Card className="space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-brand-500" />
                  Phân bố Vị trí Ứng tuyển Mục tiêu
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Thống kê các vị trí mà ứng viên đã tham gia phỏng vấn và nộp CV
                </p>
              </div>
              <Badge variant="primary">Từ Database</Badge>
            </div>

            {isLoading ? (
              <div className="space-y-4 py-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 bg-slate-800/40 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : !stats?.roleDistribution || Object.keys(stats.roleDistribution).length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Chưa có dữ liệu phân bố vị trí.
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(stats.roleDistribution).map(([role, count]) => {
                  const total = stats.totalInterviews || 1;
                  const percentage = Math.min(Math.round((count / total) * 100), 100);
                  return (
                    <div key={role} className="space-y-1.5 p-3 rounded-xl bg-slate-50/50 dark:bg-slate-800/30 border border-slate-200/50 dark:border-slate-800/60">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-slate-800 dark:text-slate-200">{role}</span>
                        <span className="text-brand-600 dark:text-brand-400 font-bold">
                          {count} phiên ({percentage}%)
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-brand-600 via-indigo-500 to-purple-500 rounded-full transition-all duration-700"
                          style={{ width: `${Math.max(percentage, 5)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          {/* Quick System Stats Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Card className="flex items-center gap-4 bg-slate-900/40 border-slate-800">
              <div className="p-3 rounded-2xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
                <HelpCircle className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Ngân hàng câu hỏi</p>
                <h4 className="text-lg font-bold text-white">149 Câu chuẩn hóa</h4>
                <p className="text-[11px] text-emerald-400 mt-0.5 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> Java, Python, React, TS, CSS...
                </p>
              </div>
            </Card>

            <Card className="flex items-center gap-4 bg-slate-900/40 border-slate-800">
              <div className="p-3 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <Layers className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-400">Kho thẻ Flashcards</p>
                <h4 className="text-lg font-bold text-white">70 Thẻ học tập</h4>
                <p className="text-[11px] text-indigo-400 mt-0.5 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> Thuật toán Lặp lại ngắt quãng
                </p>
              </div>
            </Card>
          </div>
        </div>

        {/* Right: Recent Real Activities (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Clock className="w-4 h-4 text-purple-400" />
                  Nhật ký Hoạt động Gần đây
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Các phiên phỏng vấn và CV vừa diễn ra
                </p>
              </div>
              <Badge variant="warning">Thời gian thực</Badge>
            </div>

            {isLoading ? (
              <div className="space-y-3 py-6">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-16 bg-slate-800/40 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : !stats?.recentActivities || stats.recentActivities.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400">
                Chưa có nhật ký hoạt động nào gần đây.
              </div>
            ) : (
              <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
                {stats.recentActivities.map((act) => {
                  const isInterview = act.type === 'INTERVIEW';
                  const isCv = act.type === 'CV_EVALUATION';

                  return (
                    <div
                      key={act.id}
                      className="p-3.5 rounded-2xl bg-slate-50/60 dark:bg-slate-800/40 border border-slate-200/60 dark:border-slate-800 hover:border-brand-500/40 transition space-y-1.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-white">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              isInterview
                                ? 'bg-purple-400'
                                : isCv
                                ? 'bg-sky-400'
                                : 'bg-emerald-400'
                            }`}
                          />
                          {act.title}
                        </span>
                        <span className="text-[10px] text-slate-400">{act.timestamp}</span>
                      </div>

                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {act.description}
                      </p>

                      <p className="text-[11px] font-medium text-brand-600 dark:text-brand-400 truncate">
                        {act.userEmail}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
