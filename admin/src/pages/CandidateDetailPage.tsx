import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Mail,
  Phone,
  Briefcase,
  GraduationCap,
  Calendar,
  Video,
  FileText,
  Award,
  Lock,
  Unlock,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { adminCandidateService } from '@/services/adminCandidateService';
import { CandidateDetailItem } from '@/types';

const formatEducation = (edu?: string | null): string => {
  if (!edu || !edu.trim()) return 'Chưa cập nhật';
  try {
    const p = JSON.parse(edu);
    if (p && typeof p === 'object') {
      const parts = [p.degree, p.school, p.major ? `(${p.major})` : ''].filter(Boolean);
      return parts.length > 0 ? parts.join(' - ') : 'Chưa cập nhật';
    }
  } catch {}
  return edu;
};

const formatExperience = (exp?: string | null): string => {
  if (!exp || !exp.trim()) return 'Chưa có thông tin kinh nghiệm chi tiết nào được ghi nhận.';
  try {
    const p = JSON.parse(exp);
    if (Array.isArray(p)) {
      if (p.length === 0) return 'Chưa có thông tin kinh nghiệm chi tiết nào được ghi nhận.';
      return p.map((i: any) => {
        const pos = i.position?.replace(/_/g, ' ') || 'Vị trí';
        const lvl = i.level || 'Kinh nghiệm';
        const dur = `${i.durationNumber || 1} ${i.durationUnit === 'YEAR' ? 'năm' : 'tháng'}`;
        const comp = i.company ? ` tại ${i.company}` : '';
        return `• ${pos} (${lvl}) - ${dur}${comp}`;
      }).join('\n');
    }
  } catch {}
  return exp;
};

export const CandidateDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState<CandidateDetailItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const res = await adminCandidateService.getCandidateDetail(id);
      if (res.data) {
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

  const handleToggleStatus = async () => {
    if (!candidate) return;
    const nextStatus = candidate.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setIsUpdating(true);
    try {
      await adminCandidateService.updateCandidateStatus(candidate.id, nextStatus);
      setCandidate((prev) => (prev ? { ...prev, status: nextStatus } : null));
      setIsModalOpen(false);
    } catch (e) {
      console.error('Failed to update status:', e);
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-3">
        <span className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-400">Đang tải chi tiết hồ sơ ứng viên...</p>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="text-center py-20 space-y-4">
        <div className="p-4 rounded-full bg-slate-800/80 w-16 h-16 mx-auto flex items-center justify-center text-slate-400">
          <ShieldCheck className="w-8 h-8" />
        </div>
        <p className="text-base font-semibold text-slate-300">Không tìm thấy thông tin ứng viên trong hệ thống.</p>
        <Button variant="secondary" onClick={() => navigate('/candidates')}>
          Quay lại danh sách ứng viên
        </Button>
      </div>
    );
  }

  const isLocked = candidate.status === 'LOCKED';
  const initial = candidate.fullName ? candidate.fullName.charAt(0).toUpperCase() : 'U';

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Bar with Back Button & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/candidates')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Quay lại danh sách ứng viên</span>
        </button>

        <div className="flex items-center gap-3">
          <Badge variant={isLocked ? 'danger' : 'success'}>
            {isLocked ? 'Tài khoản Đang bị khóa' : 'Tài khoản Hoạt động'}
          </Badge>

          <Button
            variant={isLocked ? 'primary' : 'danger'}
            size="sm"
            onClick={() => setIsModalOpen(true)}
            leftIcon={isLocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
          >
            {isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
          </Button>
        </div>
      </div>

      {/* Hero Profile Card */}
      <Card className="p-6 sm:p-8 bg-slate-900/60 border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-brand-600/40 to-indigo-600/40 border border-brand-500/30 text-brand-300 font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-brand-500/10">
              {initial}
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-black text-white tracking-tight">
                {candidate.fullName || 'Chưa cập nhật tên'}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-slate-500" /> {candidate.email}
                </span>
                {candidate.phone && (
                  <span className="flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-slate-500" /> {candidate.phone}
                  </span>
                )}
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-500" />
                  Tham gia: {candidate.createdAt ? new Date(candidate.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Metric Badges */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-6">
          <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5 text-brand-400" />
              Mục tiêu vị trí & nghề nghiệp
            </span>
            <p className="text-sm font-bold text-white">
              {candidate.positionGoal || 'Chưa thiết lập'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <GraduationCap className="w-3.5 h-3.5 text-brand-400" />
              Học vấn & Bằng cấp
            </span>
            <p className="text-sm font-bold text-white">
              {formatEducation(candidate.education)}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-1">
            <span className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5 text-purple-400" />
              Tổng phiên phỏng vấn đã tạo
            </span>
            <p className="text-sm font-bold text-white">
              {candidate.interviews?.length ?? candidate.totalInterviews ?? 0} phiên
            </p>
          </div>
        </div>

        {/* Experience Details */}
        <div className="mt-6 space-y-2">
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Kinh nghiệm làm việc & Kỹ năng
          </h3>
          <div className="text-sm text-slate-300 bg-slate-800/30 p-4 rounded-2xl border border-slate-800 leading-relaxed whitespace-pre-line">
            {formatExperience(candidate.experience)}
          </div>
        </div>
      </Card>

      {/* Real Interview History Section */}
      <Card className="space-y-4 bg-slate-900/60 border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Video className="w-4 h-4 text-purple-400" />
              Lịch sử Phỏng vấn AI ({candidate.interviews?.length || 0} phiên)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Các phiên phỏng vấn mock test ứng viên đã thực hiện trên hệ thống
            </p>
          </div>
        </div>

        {!candidate.interviews || candidate.interviews.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Ứng viên chưa tham gia phiên phỏng vấn AI nào.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-slate-400">
              <thead className="text-[11px] uppercase tracking-wider font-bold text-slate-300 border-b border-slate-800">
                <tr>
                  <th className="px-4 py-3">Vị trí & Cấp bậc</th>
                  <th className="px-4 py-3">Điểm số AI</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-4 py-3 text-right">Chi tiết</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {candidate.interviews.map((int) => (
                  <tr key={int.id} className="hover:bg-slate-800/40 transition">
                    <td className="px-4 py-3 font-semibold text-white">
                      {int.position}
                      {int.level && <span className="text-xs text-slate-400 block font-normal">{int.level}</span>}
                    </td>
                    <td className="px-4 py-3 font-bold text-emerald-400">
                      {int.overallScore !== undefined && int.overallScore !== null ? `${Math.round(int.overallScore)}/100` : 'Chưa có'}
                    </td>
                    <td className="px-4 py-3">
                      {(() => {
                        const map: Record<string, { label: string; variant: 'success' | 'warning' | 'info' | 'danger' | 'neutral' }> = {
                          COMPLETED: { label: 'Hoàn thành', variant: 'success' },
                          IN_PROGRESS: { label: 'Đang diễn ra', variant: 'info' },
                          INITIALIZED: { label: 'Chờ bắt đầu', variant: 'warning' },
                          CANCELLED: { label: 'Đã hủy', variant: 'danger' },
                        };
                        const conf = map[int.status] || { label: int.status, variant: 'neutral' };
                        return <Badge variant={conf.variant}>{conf.label}</Badge>;
                      })()}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-400">
                      {int.createdAt ? new Date(int.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => navigate(`/interviews/${int.id}`)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-slate-800 transition"
                        title="Xem chi tiết phiên"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Real Uploaded CVs & ATS Scores */}
      <Card className="space-y-4 bg-slate-900/60 border-slate-800">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-400" />
              Hồ sơ CV Đã Tải lên & Điểm ATS ({candidate.cvs?.length || 0} hồ sơ)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Kết quả quét từ khóa và mức độ phù hợp hồ sơ ứng viên
            </p>
          </div>
        </div>

        {!candidate.cvs || candidate.cvs.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Ứng viên chưa tải lên hồ sơ CV nào.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {candidate.cvs.map((cv) => (
              <div
                key={cv.id}
                className="p-4 rounded-2xl bg-slate-800/40 border border-slate-800 space-y-2 hover:border-sky-500/40 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white text-xs truncate max-w-[200px]" title={cv.originalFileName}>
                    {cv.originalFileName || 'Tài liệu CV'}
                  </span>
                  <Badge variant={cv.matchScore && cv.matchScore >= 70 ? 'success' : 'warning'}>
                    ATS: {cv.matchScore ?? 0}%
                  </Badge>
                </div>
                <p className="text-[11px] text-slate-500">
                  Tải lên ngày: {cv.uploadedAt ? new Date(cv.uploadedAt).toLocaleDateString('vi-VN') : 'N/A'}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Lock/Unlock Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản ứng viên'}
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Bạn có chắc chắn muốn {isLocked ? 'mở khóa' : 'khóa'} tài khoản{' '}
            <strong className="text-white">{candidate.fullName}</strong> ({candidate.email}) không?
          </p>
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isUpdating}>
              Hủy
            </Button>
            <Button
              variant={isLocked ? 'primary' : 'danger'}
              onClick={handleToggleStatus}
              isLoading={isUpdating}
            >
              {isLocked ? 'Mở khóa ngay' : 'Xác nhận khóa'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
