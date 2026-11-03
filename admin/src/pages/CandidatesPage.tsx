import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CandidateHeaderNav } from '@/components/candidates/CandidateHeaderNav';
import { CandidateKpiCards } from '@/components/candidates/CandidateKpiCards';
import { CandidatePositionDistribution } from '@/components/candidates/CandidatePositionDistribution';
import { CandidateReengagementReport } from '@/components/candidates/CandidateReengagementReport';
import { CandidateListFilterBar } from '@/components/candidates/CandidateListFilterBar';
import { CandidateTable } from '@/components/candidates/CandidateTable';
import {
  Candidate,
  CandidateFilterSegment,
  CandidateMetrics,
  INITIAL_CANDIDATES,
  SYSTEM_TOTAL_ACCOUNTS,
} from '@/types/candidateManagement';

export const CandidatesPage: React.FC = () => {
  const navigate = useNavigate();

  // Chuyển đổi giữa 2 màn hình: 'dashboard' (Tổng quan 1 màn hình) | 'list' (Danh sách & Thao tác)
  const [screen, setScreen] = useState<'dashboard' | 'list'>('dashboard');

  const [candidates, setCandidates] = useState<Candidate[]>(INITIAL_CANDIDATES);
  const [segment, setSegment] = useState<CandidateFilterSegment>('all');
  const [positionFilter, setPositionFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [toast, setToast] = useState<string | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Tính toán các chỉ số cốt lõi (Metrics)
  const metrics = useMemo<CandidateMetrics>(() => {
    const total = candidates.length;

    // Đã kích hoạt: có nộp CV ATS hoặc tham gia phỏng vấn AI
    const activated = candidates.filter(
      (c) => c.interviewsCount > 0 || c.cvAtsCount > 0
    );

    // Hoạt động 7 ngày qua (Active thực chất)
    const active7d = candidates.filter(
      (c) =>
        c.lastActiveDaysAgo !== null &&
        c.lastActiveDaysAgo <= 7 &&
        (c.interviewsCount > 0 || c.cvAtsCount > 0)
    );

    // Chưa kích hoạt quá 7 ngày (Cần gửi email kích cầu)
    const inactiveOver7d = candidates.filter(
      (c) =>
        c.interviewsCount === 0 &&
        c.cvAtsCount === 0 &&
        c.daysSinceSignup > 7
    );

    const activationRate =
      total > 0 ? Math.round((activated.length / total) * 100) : 0;
    const active7dRate =
      total > 0 ? Math.round((active7d.length / total) * 100) : 0;

    const unsetCount = candidates.filter(
      (c) => c.targetPosition === 'UNSET'
    ).length;
    const backendCount = candidates.filter(
      (c) => c.targetPosition === 'BACKEND_DEVELOPER'
    ).length;

    const positionsCountMap: Record<string, number> = {};
    for (const c of candidates) {
      const pos = c.targetPosition || 'UNSET';
      positionsCountMap[pos] = (positionsCountMap[pos] || 0) + 1;
    }

    return {
      total,
      totalAccounts: SYSTEM_TOTAL_ACCOUNTS,
      activated,
      active7d,
      inactiveOver7d,
      activationRate,
      active7dRate,
      unsetCount,
      backendCount,
      positionsCountMap,
    };
  }, [candidates]);

  // Chuyển sang màn hình Danh sách kèm bộ lọc tương ứng
  const openListWithFilter = (
    targetSegment: CandidateFilterSegment,
    targetPos: string = 'ALL'
  ) => {
    setSegment(targetSegment);
    setPositionFilter(targetPos);
    setScreen('list');
  };

  // Gửi email kích cầu
  const handleSendReengageEmail = (targets: Candidate[]) => {
    if (targets.length === 0) return;
    const ids = new Set(targets.map((t) => t.id));
    setCandidates((prev) =>
      prev.map((c) =>
        ids.has(c.id) ? { ...c, reengagementSentAt: 'Đã gửi 03/11' } : c
      )
    );
    notify(`Đã gửi email kích cầu thành công tới ${targets.length} ứng viên.`);
  };

  // Khóa / Mở khóa tài khoản
  const handleToggleLock = (id: string) => {
    setCandidates((prev) =>
      prev.map((c) =>
        c.id === id
          ? {
            ...c,
            accountStatus: c.accountStatus === 'active' ? 'locked' : 'active',
          }
          : c
      )
    );
    notify('Đã cập nhật trạng thái tài khoản ứng viên.');
  };

  // Lọc danh sách ứng viên ở màn hình 2
  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      const isActivated = c.interviewsCount > 0 || c.cvAtsCount > 0;
      const isActive7d =
        c.lastActiveDaysAgo !== null &&
        c.lastActiveDaysAgo <= 7 &&
        isActivated;
      const isInactiveOver7d = !isActivated && c.daysSinceSignup > 7;

      if (segment === 'activated' && !isActivated) return false;
      if (segment === 'active_7d' && !isActive7d) return false;
      if (segment === 'inactive_over_7d' && !isInactiveOver7d) return false;

      if (positionFilter !== 'ALL' && c.targetPosition !== positionFilter) {
        return false;
      }

      if (search.trim()) {
        const q = search.toLowerCase();
        const matchName = c.name.toLowerCase().includes(q);
        const matchEmail = c.email.toLowerCase().includes(q);
        if (!matchName && !matchEmail) return false;
      }
      return true;
    });
  }, [candidates, segment, positionFilter, search]);

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      {/* Toast thông báo hành động */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-lg text-xs font-semibold flex items-center gap-2 border border-slate-700 animate-slideUp">
          <span>{toast}</span>
        </div>
      )}

      {/* Header điều hướng - Ẩn khi ở màn hình Danh sách để chừa chỗ tối đa cho CandidateTable */}
      {screen === 'dashboard' && (
        <CandidateHeaderNav
          screen={screen}
          onScreenChange={setScreen}
          totalCandidates={metrics.total}
        />
      )}

      {/* =================================================================== */}
      {/* MÀN HÌNH 1: TỔNG QUAN ỨNG VIÊN (GỌN TRONG 1 MÀN HÌNH)               */}
      {/* =================================================================== */}
      {screen === 'dashboard' && (
        <div className="space-y-5 animate-fadeIn">
          {/* Hàng 1: 4 Thẻ KPI Trọng tâm */}
          <CandidateKpiCards
            metrics={metrics}
            onCardClick={openListWithFilter}
            onSendReengageAll={() => handleSendReengageEmail(metrics.inactiveOver7d)}
          />

          {/* Hàng 2: Phân bố Vị trí (7 cột) & Báo cáo kích cầu (5 cột) */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <CandidatePositionDistribution
              metrics={metrics}
              onSelectPosition={(pos) => openListWithFilter('all', pos)}
              onViewAll={() => openListWithFilter('all')}
            />

            <CandidateReengagementReport
              inactiveCandidates={metrics.inactiveOver7d}
              onSendSingle={(cand) => handleSendReengageEmail([cand])}
              onSendAll={() => handleSendReengageEmail(metrics.inactiveOver7d)}
              onViewList={() => openListWithFilter('inactive_over_7d')}
            />
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* MÀN HÌNH 2: DANH SÁCH ỨNG VIÊN & THAO TÁC (TÁCH BIỆT)               */}
      {/* =================================================================== */}
      {screen === 'list' && (
        <div className="space-y-4 animate-fadeIn">
          {/* Bộ lọc phân khúc & Ô tìm kiếm */}
          <CandidateListFilterBar
            metrics={metrics}
            segment={segment}
            onSegmentChange={setSegment}
            search={search}
            onSearchChange={setSearch}
            positionFilter={positionFilter}
            onPositionChange={setPositionFilter}
            onResetFilters={() => {
              setSegment('all');
              setPositionFilter('ALL');
              setSearch('');
            }}
            onBackToOverview={() => setScreen('dashboard')}
            onSendReengageAll={() => handleSendReengageEmail(metrics.inactiveOver7d)}
          />

          {/* Bảng dữ liệu ứng viên */}
          <CandidateTable
            candidates={filteredCandidates}
            onToggleLock={handleToggleLock}
            onSendReengage={(cand) => handleSendReengageEmail([cand])}
            onViewCandidateDetail={(id) => navigate(`/candidates/${id}`)}
          />
        </div>
      )}
    </div>
  );
};
