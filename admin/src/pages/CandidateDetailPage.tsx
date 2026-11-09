import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ShieldCheck, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { FeedbackModal } from '@/components/ui/FeedbackModal';
import { CandidateReengageEmailModal } from '@/components/candidates/CandidateReengageEmailModal';
import { adminCandidateService } from '@/services/adminCandidateService';
import { CandidateDetailItem } from '@/types';
import { Candidate } from '@/types/candidateManagement';
import { CandidateDetailHeader } from '@/components/candidates/detail/CandidateDetailHeader';
import { CandidateProfileCard } from '@/components/candidates/detail/CandidateProfileCard';
import { CandidateDetailStatsSection } from '@/components/candidates/detail/CandidateDetailStatsSection';
import { CandidateActivityHistorySection } from '@/components/candidates/detail/CandidateActivityHistorySection';
import { calculateProfileCompletion, getInitials } from '@/components/candidates/detail/candidateDetailUtils';

export const CandidateDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [candidate, setCandidate] = useState<CandidateDetailItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  // Modals & Toasts
  const [isLockModalOpen, setIsLockModalOpen] = useState(false);
  const [isReengageModalOpen, setIsReengageModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const res = await adminCandidateService.getCandidateDetail(id);
      if (res && res.data) {
        setCandidate(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch candidate detail:', e);
      setCandidate(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  // Compute profile completion metrics
  const completion = useMemo(() => {
    if (!candidate) {
      return { totalFields: 4, filledCount: 0, percentage: 0, missingLabels: [] };
    }
    return calculateProfileCompletion({
      address: candidate.address,
      bio: candidate.bio,
      education: candidate.education,
      experience: candidate.experience,
    });
  }, [candidate]);

  // Handle status toggle (ACTIVE <-> LOCKED)
  const handleToggleStatus = async () => {
    if (!candidate) return;
    const nextStatus = candidate.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setIsUpdatingStatus(true);
    try {
      await adminCandidateService.updateCandidateStatus(candidate.id, nextStatus);
      setCandidate((prev) => (prev ? { ...prev, status: nextStatus } : null));
      setIsLockModalOpen(false);
      showToast(
        nextStatus === 'LOCKED'
          ? `Đã khóa tài khoản ứng viên ${candidate.fullName || candidate.email}.`
          : `Đã mở khóa tài khoản ứng viên ${candidate.fullName || candidate.email}.`
      );
    } catch (e) {
      console.error('Failed to update candidate status:', e);
      showToast('Có lỗi xảy ra khi cập nhật trạng thái tài khoản. Vui lòng thử lại.');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  // Handle sending re-engagement email
  const handleSendReengage = async (payload: {
    candidateIds: string[];
    subject: string;
    message: string;
  }) => {
    if (!candidate) return;
    setIsSendingEmail(true);
    try {
      await adminCandidateService.sendReengageEmail(payload);
      const nowIso = new Date().toISOString();
      setCandidate((prev) => (prev ? { ...prev, reengagementSentAt: nowIso } : null));
      setIsReengageModalOpen(false);
      showToast(`Đã gửi email thành công tới ${candidate.email}!`);
    } catch (e) {
      console.error('Failed to send re-engage email:', e);
      showToast('Không thể gửi email kích cầu. Vui lòng kiểm tra lại dịch vụ gửi email.');
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Map to targets format for CandidateReengageEmailModal
  const reengageTargets = useMemo<Candidate[]>(() => {
    if (!candidate) return [];
    return [
      {
        id: candidate.id,
        initials: getInitials(candidate.fullName),
        name: candidate.fullName || 'Ứng viên',
        email: candidate.email,
        phone: candidate.phone,
        targetPosition: candidate.positionGoal || 'UNSET',
        targetPositionLabel: candidate.positionGoal || 'Chưa thiết lập',
        interviewsCount: candidate.stats?.totalInterviews || candidate.interviews?.length || 0,
        cvAtsCount: candidate.stats?.totalCvEvaluations || candidate.cvs?.length || 0,
        registeredAt: candidate.createdAt,
        daysSinceSignup: 0,
        lastActiveDaysAgo: null,
        lastActiveLabel: '',
        accountStatus: candidate.status === 'LOCKED' ? 'locked' : 'active',
        reengagementSentAt: candidate.reengagementSentAt || null,
      },
    ];
  }, [candidate]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 space-y-3">
        <Loader2 className="w-9 h-9 text-blue-600 animate-spin" />
        <p className="text-sm font-medium text-slate-600">Đang tải chi tiết hồ sơ ứng viên...</p>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="max-w-md mx-auto text-center py-24 space-y-4 bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
        <div className="p-4 rounded-2xl bg-blue-50 w-16 h-16 mx-auto flex items-center justify-center text-blue-600 border border-blue-100">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900">Không tìm thấy thông tin ứng viên</h2>
          <p className="text-xs text-slate-600">
            Hồ sơ này có thể đã bị xóa hoặc đường dẫn truy cập không còn chính xác.
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/candidates')} className="w-full">
          Quay lại danh sách ứng viên
        </Button>
      </div>
    );
  }

  const isLocked = candidate.status === 'LOCKED';

  return (
    <div className="space-y-6 pb-12 animate-fadeIn font-sans">
      {/* Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-slate-700 text-xs font-semibold flex items-center gap-2">
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Bar & Action Controls */}
      <CandidateDetailHeader
        candidate={candidate}
        completionPercentage={completion.percentage}
        onOpenLockModal={() => setIsLockModalOpen(true)}
        onOpenReengageModal={() => setIsReengageModalOpen(true)}
      />

      {/* Candidate Profile Details & Completion */}
      <CandidateProfileCard candidate={candidate} completion={completion} />

      {/* 4 Statistics Cards */}
      <CandidateDetailStatsSection
        candidate={candidate}
        onOpenReengageModal={() => setIsReengageModalOpen(true)}
      />

      {/* Activity History: Interviews & CV ATS Tabs */}
      <CandidateActivityHistorySection candidate={candidate} />

      {/* Lock/Unlock Confirmation Modal */}
      <FeedbackModal
        isOpen={isLockModalOpen}
        onClose={() => setIsLockModalOpen(false)}
        type={isLocked ? 'confirm' : 'danger'}
        title={isLocked ? 'Mở khóa tài khoản ứng viên' : 'Khóa tài khoản ứng viên'}
        message={
          <div className="space-y-5 ">
            <p className="text-sm font-bold text-rose-600">
              Bạn có chắc chắn muốn {isLocked ? 'mở khóa' : 'khóa'} tài khoản của ứng viên{' '}
              (<strong className="underline">{candidate.fullName || candidate.email}</strong>)?
            </p>
            {isLocked ? (
              <p className="text-xs">
                Sau khi mở khóa, ứng viên sẽ có thể đăng nhập bình thường và tiếp tục sử dụng các dịch vụ của devReady.
              </p>
            ) : (
              <p className="text-xs">
                Khi bị khóa, ứng viên sẽ ngay lập tức bị thu hồi phiên đăng nhập hiện tại và không thể truy cập hệ thống cho đến khi được mở khóa.
              </p>
            )}
          </div>
        }
        confirmText={isLocked ? 'Xác nhận mở khóa' : 'Xác nhận khóa'}
        confirmVariant={isLocked ? 'primary' : 'danger'}
        onConfirm={handleToggleStatus}
        isLoading={isUpdatingStatus}
      />

      {/* Re-engagement Email Modal */}
      <CandidateReengageEmailModal
        isOpen={isReengageModalOpen}
        onClose={() => setIsReengageModalOpen(false)}
        targets={reengageTargets}
        onConfirmSend={handleSendReengage}
        isSending={isSendingEmail}
      />
    </div>
  );
};
