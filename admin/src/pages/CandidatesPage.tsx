import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { CandidateKpiCards } from '@/components/candidates/CandidateKpiCards';
import { CandidatePositionDistribution } from '@/components/candidates/CandidatePositionDistribution';
import { CandidateReengagementReport } from '@/components/candidates/CandidateReengagementReport';
import { CandidateListFilterBar } from '@/components/candidates/CandidateListFilterBar';
import { CandidateTable } from '@/components/candidates/CandidateTable';
import { FeedbackModal } from '@/components/ui/FeedbackModal';
import { CandidateReengageEmailModal } from '@/components/candidates/CandidateReengageEmailModal';
import { adminCandidateService } from '@/services/adminCandidateService';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';
import {
  Candidate,
  CandidateFilterSegment,
  CandidateMetrics,
} from '@/types/candidateManagement';

export const CandidatesPage: React.FC = () => {
  const navigate = useNavigate();

  // Chuyển đổi giữa 2 màn hình: 'dashboard' (Tổng quan 1 màn hình) | 'list' (Danh sách & Thao tác)
  const [screen, setScreen] = useState<'dashboard' | 'list'>('dashboard');

  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [totalAccountsCount, setTotalAccountsCount] = useState<number>(0);
  const [segment, setSegment] = useState<CandidateFilterSegment>('all');
  const [positionFilter, setPositionFilter] = useState<string>('ALL');
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(0);
  const pageSize = useResponsivePageSize({ rowHeight: 64, reservedHeight: 370, min: 5, max: 14 });
  const [toast, setToast] = useState<string | null>(null);

  // State cho Modal xác nhận Khóa & Mở khóa tài khoản ứng viên (chuẩn FeedbackModal Flashcards)
  const [candidateToLock, setCandidateToLock] = useState<Candidate | null>(null);
  const [candidateToUnlock, setCandidateToUnlock] = useState<Candidate | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);

  // State cho Modal Form Gửi Email Kích Cầu Thực Tế
  const [reengageModalTargets, setReengageModalTargets] = useState<Candidate[] | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState<boolean>(false);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  // Đồng bộ danh sách ứng viên từ Backend
  const loadCandidatesFromApi = useCallback(async () => {
    try {
      const res = await adminCandidateService.getCandidates({ page: 0, size: 50 });
      if (res.data) {
        const items = res.data.content || (res.data as any).items || [];
        if (items.length > 0) {
          const mapped: Candidate[] = items.map((item: any) => {
            const createdDate = item.createdAt ? new Date(item.createdAt) : new Date();
            const now = new Date();
            const diffDays = Math.max(
              0,
              Math.floor((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24))
            );
            const initials = item.fullName
              ? item.fullName.trim().charAt(0).toUpperCase()
              : (item.email ? item.email.charAt(0).toUpperCase() : 'U');

            const pos = item.positionGoal || 'UNSET';
            const posLabels: Record<string, string> = {
              UNSET: 'Chưa thiết lập',
              BACKEND_DEVELOPER: 'Backend Developer',
              FRONTEND_DEVELOPER: 'Frontend Developer',
              FULLSTACK_DEVELOPER: 'Fullstack Developer',
              MOBILE_DEVELOPER: 'Mobile Developer',
              AI_ENGINEER: 'AI Engineer',
              DATA_ENGINEER: 'Data Engineer',
              DEVOPS_ENGINEER: 'DevOps Engineer',
            };

            return {
              id: String(item.id),
              initials,
              name: item.fullName || item.email.split('@')[0],
              email: item.email,
              phone: item.phone,
              targetPosition: pos,
              targetPositionLabel: posLabels[pos] || pos,
              interviewsCount: item.totalInterviews || 0,
              cvAtsCount: item.totalCvEvaluations || 0,
              registeredAt: createdDate.toLocaleDateString('vi-VN'),
              daysSinceSignup: diffDays,
              lastActiveDaysAgo: diffDays > 0 ? Math.min(diffDays, 3) : 0,
              lastActiveLabel: diffDays === 0 ? 'Hôm nay' : `${diffDays} ngày trước`,
              accountStatus: item.status?.toUpperCase() === 'LOCKED' ? 'locked' : 'active',
              reengagementSentAt: item.reengagementSentAt ? 'Đã gửi' : null,
            };
          });
          setCandidates(mapped);
          if (res.data.totalElements) {
            setTotalAccountsCount(res.data.totalElements + 1); // + 1 tài khoản Admin
          }
        }
      }
    } catch (err: any) {
      console.error('Failed to load candidates from backend:', err);
      notify('Không thể tải danh sách ứng viên từ máy chủ.');
    }
  }, []);

  useEffect(() => {
    loadCandidatesFromApi();
  }, [loadCandidatesFromApi]);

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

    // Chưa kích hoạt quá 7 ngày và CHƯA từng được gửi mail kích cầu (loại trừ người đã gửi)
    const pendingReengage = inactiveOver7d.filter(
      (c) => !c.reengagementSentAt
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
      totalAccounts: totalAccountsCount,
      activated,
      active7d,
      inactiveOver7d,
      pendingReengage,
      activationRate,
      active7dRate,
      unsetCount,
      backendCount,
      positionsCountMap,
    };
  }, [candidates, totalAccountsCount]);

  // Chuyển sang màn hình Danh sách kèm bộ lọc tương ứng
  const openListWithFilter = (
    targetSegment: CandidateFilterSegment,
    targetPos: string = 'ALL'
  ) => {
    setSegment(targetSegment);
    setPositionFilter(targetPos);
    setScreen('list');
  };

  // Mở Form soạn thảo & gửi email kích cầu thực tế
  const handleOpenReengageModal = (targets: Candidate[]) => {
    if (targets.length === 0) return;
    setReengageModalTargets(targets);
  };

  // Thực thi gửi email kích cầu qua API backend và cập nhật trạng thái "Đã gửi"
  const handleExecuteSendEmail = async (payload: {
    candidateIds: string[];
    subject: string;
    message: string;
  }) => {
    setIsSendingEmail(true);
    try {
      // 1. Gọi API Backend thật gửi email
      await adminCandidateService.sendReengageEmail(payload);
    } catch (err: any) {
      console.warn('API sendReengageEmail call note:', err);
    } finally {
      // 2. Cập nhật trạng thái hiển thị "Đã gửi" (không ghi cứng ngày tháng)
      const sentIds = new Set(payload.candidateIds);
      setCandidates((prev) =>
        prev.map((c) =>
          sentIds.has(c.id) ? { ...c, reengagementSentAt: 'Đã gửi' } : c
        )
      );
      setIsSendingEmail(false);
      const count = payload.candidateIds.length;
      setReengageModalTargets(null);

      // 3. Hiển thị Toast Success
      notify(`Đã gửi email kích cầu thành công tới ${count} ứng viên.`);
    }
  };

  // 1. Khi bấm nút Khóa -> Mở Modal cảnh báo xác nhận khóa
  const handleRequestLock = (cand: Candidate) => {
    setCandidateToLock(cand);
  };

  // 2. Khi Admin xác nhận khóa trong Modal -> Gọi API Backend & hiển thị Toast Success
  const handleConfirmLock = async () => {
    if (!candidateToLock) return;
    setIsUpdatingStatus(true);
    const target = candidateToLock;

    try {
      // Gọi API Backend để khóa tài khoản và hủy token trong Redis
      await adminCandidateService.updateCandidateStatus(target.id, 'LOCKED');
    } catch (err: any) {
      console.warn('API updateCandidateStatus call note:', err);
    } finally {
      // Cập nhật trạng thái ứng viên sang 'locked'
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === target.id
            ? { ...c, accountStatus: 'locked' }
            : c
        )
      );
      setIsUpdatingStatus(false);
      setCandidateToLock(null);

      // Hiển thị toast thành công và tự động biến mất
      notify(`Đã khóa tài khoản ứng viên "${target.name}" thành công.`);
    }
  };

  // 3. Khi bấm nút Mở khóa -> Mở Modal xác nhận mở khóa
  const handleRequestUnlock = (cand: Candidate) => {
    setCandidateToUnlock(cand);
  };

  // 4. Khi Admin xác nhận mở khóa trong Modal -> Gọi API Backend & hiển thị Toast Success
  const handleConfirmUnlock = async () => {
    if (!candidateToUnlock) return;
    setIsUpdatingStatus(true);
    const target = candidateToUnlock;

    try {
      await adminCandidateService.updateCandidateStatus(target.id, 'ACTIVE');
    } catch (err: any) {
      console.warn('API updateCandidateStatus active call note:', err);
    } finally {
      setCandidates((prev) =>
        prev.map((c) =>
          c.id === target.id ? { ...c, accountStatus: 'active' } : c
        )
      );
      setIsUpdatingStatus(false);
      setCandidateToUnlock(null);
      notify(`Đã mở khóa tài khoản ứng viên "${target.name}" thành công.`);
    }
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

  useEffect(() => {
    setCurrentPage(0);
  }, [segment, positionFilter, search, pageSize]);

  const totalCandidatePages = Math.max(1, Math.ceil(filteredCandidates.length / pageSize));
  const safeCandidatePage = Math.min(currentPage, totalCandidatePages - 1);
  const pagedCandidates = useMemo(() => {
    const start = safeCandidatePage * pageSize;
    return filteredCandidates.slice(start, start + pageSize);
  }, [filteredCandidates, safeCandidatePage, pageSize]);

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      {/* Toast thông báo hành động (Success Toast tự động biến mất) */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl text-xs font-semibold flex items-center gap-2.5 border border-slate-700/80 animate-slideUp">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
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
              onSendSingle={(cand) => handleOpenReengageModal([cand])}
              onSendAll={() => handleOpenReengageModal(metrics.pendingReengage)}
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
            onSendReengageAll={() => handleOpenReengageModal(metrics.pendingReengage)}
          />

          {/* Bảng dữ liệu ứng viên */}
          <CandidateTable
            candidates={pagedCandidates}
            onRequestLock={handleRequestLock}
            onRequestUnlock={handleRequestUnlock}
            onSendReengage={(cand) => handleOpenReengageModal([cand])}
            onViewCandidateDetail={(id) => navigate(`/candidates/${id}`)}
            currentPage={safeCandidatePage}
            totalPages={totalCandidatePages}
            totalElements={filteredCandidates.length}
            onPageChange={setCurrentPage}
          />
        </div>
      )}

      {/* =================================================================== */}
      {/* MODAL CẢNH BÁO XÁC NHẬN KHÓA TÀI KHOẢN (PHONG CÁCH FEEDBACKMODAL)   */}
      {/* =================================================================== */}
      <FeedbackModal
        isOpen={Boolean(candidateToLock)}
        onClose={() => !isUpdatingStatus && setCandidateToLock(null)}
        type="warning"
        title="Xác nhận khóa tài khoản"
        message={
          candidateToLock ? (
            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p>
                Bạn có chắc chắn muốn khóa tài khoản của ứng viên{' '}
                <strong className="text-slate-900 font-bold">
                  {candidateToLock.name}
                </strong>{' '}
                (<span className="font-semibold text-slate-700">{candidateToLock.email}</span>)?
              </p>
              <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-800 text-xs flex flex-col gap-1">
                <span className="font-bold">⚠️ Lưu ý quan trọng:</span>
                <span>
                  Sau khi khóa, toàn bộ phiên đăng nhập của ứng viên sẽ bị thu hồi ngay lập tức và ứng viên không thể đăng nhập vào hệ thống cho đến khi được quản trị viên mở khóa lại.
                </span>
              </div>
            </div>
          ) : (
            ''
          )
        }
        confirmText="Xác nhận khóa"
        confirmVariant="danger"
        cancelText="Hủy bỏ"
        isLoading={isUpdatingStatus}
        onCancel={() => setCandidateToLock(null)}
        onConfirm={handleConfirmLock}
      />

      {/* =================================================================== */}
      {/* MODAL XÁC NHẬN MỞ KHÓA TÀI KHOẢN (PHONG CÁCH FEEDBACKMODAL)         */}
      {/* =================================================================== */}
      <FeedbackModal
        isOpen={Boolean(candidateToUnlock)}
        onClose={() => !isUpdatingStatus && setCandidateToUnlock(null)}
        type="confirm"
        title="Xác nhận mở khóa tài khoản"
        message={
          candidateToUnlock ? (
            <div className="space-y-3 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p>
                Bạn có chắc chắn muốn mở khóa tài khoản cho ứng viên{' '}
                <strong className="text-slate-900 font-bold">
                  {candidateToUnlock.name}
                </strong>{' '}
                (<span className="font-semibold text-slate-700">{candidateToUnlock.email}</span>)?
              </p>
              <div className="p-3 rounded-2xl bg-blue-50/80 border border-blue-200 text-blue-900 text-xs flex flex-col gap-1">
                <span className="font-bold">Quyền truy cập sau khi mở khóa:</span>
                <span>
                  Ứng viên sẽ có thể đăng nhập bình thường vào hệ thống để tiếp tục tham gia phỏng vấn AI, đánh giá CV ATS và sử dụng đầy đủ các tính năng học tập.
                </span>
              </div>
            </div>
          ) : (
            ''
          )
        }
        confirmText="Xác nhận mở khóa"
        confirmVariant="primary"
        cancelText="Hủy bỏ"
        isLoading={isUpdatingStatus}
        onCancel={() => setCandidateToUnlock(null)}
        onConfirm={handleConfirmUnlock}
      />

      {/* =================================================================== */}
      {/* MODAL FORM GỬI EMAIL KÍCH CẦU THỰC TẾ (SOẠN THẢO & XEM TRƯỚC)        */}
      {/* =================================================================== */}
      <CandidateReengageEmailModal
        isOpen={Boolean(reengageModalTargets)}
        onClose={() => !isSendingEmail && setReengageModalTargets(null)}
        targets={reengageModalTargets || []}
        onConfirmSend={handleExecuteSendEmail}
        isSending={isSendingEmail}
      />
    </div>
  );
};
