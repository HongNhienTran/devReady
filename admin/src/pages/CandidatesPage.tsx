import React, { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  Eye,
  Briefcase,
  Mail,
  Lock,
  Unlock,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Phone,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { adminCandidateService } from '@/services/adminCandidateService';
import { CandidateItem } from '@/types';
import { useNavigate } from 'react-router-dom';

export const CandidatesPage: React.FC = () => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState<CandidateItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [careerFilter, setCareerFilter] = useState<string>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Lock/Unlock Modal
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const loadCandidates = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminCandidateService.getCandidates({
        page: currentPage,
        size: pageSize,
        search: searchQuery.trim() || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        career: careerFilter === 'ALL' ? undefined : careerFilter,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setCandidates(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (err) {
      console.error('Failed to load candidates:', err);
      setCandidates([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, statusFilter, careerFilter]);

  useEffect(() => {
    loadCandidates();
  }, [loadCandidates]);

  const handleToggleLockStatus = async () => {
    if (!selectedCandidate) return;
    const nextStatus = selectedCandidate.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    setIsUpdating(true);

    try {
      await adminCandidateService.updateCandidateStatus(selectedCandidate.id, nextStatus);
      setCandidates((prev) =>
        prev.map((c) => (c.id === selectedCandidate.id ? { ...c, status: nextStatus } : c))
      );
      setIsModalOpen(false);
    } catch (e) {
      console.error('Failed to toggle status:', e);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Quản lý Ứng viên
            </h1>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-500/15 text-brand-500 border border-brand-500/30">
              {totalElements} ỨNG VIÊN
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tra cứu thông tin hồ sơ, quản lý trạng thái tài khoản và phân tích lịch sử phỏng vấn
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => loadCandidates()}
          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
        >
          Làm mới
        </Button>
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-4 bg-slate-900/40 border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6">
            <Input
              placeholder="Tìm kiếm theo họ tên, email..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(0);
              }}
              leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(0);
                }}
                aria-label="Lọc theo trạng thái tài khoản"
                className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả trạng thái</option>
                <option value="ACTIVE">Hoạt động (Active)</option>
                <option value="LOCKED">Bị khóa (Locked)</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <select
                value={careerFilter}
                onChange={(e) => {
                  setCareerFilter(e.target.value);
                  setCurrentPage(0);
                }}
                aria-label="Lọc theo nhóm ngành nghề"
                className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả ngành nghề</option>
                <option value="SOFTWARE_ENGINEERING">Software Engineering</option>
                <option value="DATA_AI">Data & AI</option>
                <option value="CLOUD_DEVOPS">Cloud & DevOps</option>
                <option value="SECURITY">Cyber Security</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Candidates Data Table */}
      <Card className="p-0 overflow-hidden bg-slate-900/60 border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-400">
            <thead className="bg-slate-800/60 text-[11px] uppercase tracking-wider font-bold text-slate-300 border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Ứng viên</th>
                <th className="px-6 py-4">Vị trí mục tiêu</th>
                <th className="px-6 py-4">Hoạt động</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <span className="w-8 h-8 inline-block border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-xs text-slate-400 mt-2">Đang tải dữ liệu ứng viên từ máy chủ...</p>
                  </td>
                </tr>
              ) : candidates.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-16 text-center">
                    <div className="space-y-2">
                      <Filter className="w-8 h-8 mx-auto text-slate-600" />
                      <p className="text-sm font-medium text-slate-400">Không tìm thấy ứng viên nào phù hợp.</p>
                      <p className="text-xs text-slate-500">Thử xóa bộ lọc hoặc tìm kiếm bằng từ khóa khác.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                candidates.map((cand) => {
                  const initial = cand.fullName ? cand.fullName.charAt(0).toUpperCase() : 'U';
                  const isLocked = cand.status === 'LOCKED';

                  return (
                    <tr
                      key={cand.id}
                      className="hover:bg-slate-800/40 transition duration-150 group"
                    >
                      {/* Candidate Profile */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-600/30 to-indigo-600/30 border border-brand-500/30 text-brand-300 font-bold flex items-center justify-center shrink-0 shadow-xs">
                            {initial}
                          </div>
                          <div>
                            <p className="font-bold text-slate-100 group-hover:text-brand-400 transition">
                              {cand.fullName || 'Chưa cập nhật tên'}
                            </p>
                            <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                              <Mail className="w-3 h-3 text-slate-500" /> {cand.email}
                            </p>
                            {cand.phone && (
                              <p className="text-[11px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                                <Phone className="w-3 h-3" /> {cand.phone}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Position & Education */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                          <Briefcase className="w-3.5 h-3.5 text-brand-400" />
                          {cand.positionGoal || cand.careerGoal || 'Chưa thiết lập mục tiêu'}
                        </span>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {cand.education || 'Chưa cập nhật học vấn'}
                        </p>
                      </td>

                      {/* Activity Stats */}
                      <td className="px-6 py-4">
                        <div className="space-y-1 text-xs">
                          <span className="font-medium text-purple-400 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
                            {cand.totalInterviews} phiên phỏng vấn
                          </span>
                          <span className="font-medium text-sky-400 flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
                            {cand.totalCvEvaluations} lượt chấm CV ATS
                          </span>
                        </div>
                      </td>

                      {/* Status */}
                      <td className="px-6 py-4">
                        {isLocked ? (
                          <Badge variant="danger">Đã bị khóa</Badge>
                        ) : (
                          <Badge variant="success">Hoạt động</Badge>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => navigate(`/candidates/${cand.id}`)}
                            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
                            title="Xem chi tiết hồ sơ & lịch sử"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedCandidate(cand);
                              setIsModalOpen(true);
                            }}
                            className={`p-2 rounded-xl transition ${
                              isLocked
                                ? 'text-emerald-400 hover:bg-emerald-950/40'
                                : 'text-rose-400 hover:bg-rose-950/40'
                            }`}
                            title={isLocked ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                          >
                            {isLocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span>
              Trang <strong>{currentPage + 1}</strong> trên tổng số <strong>{totalPages}</strong> trang ({totalElements} ứng viên)
            </span>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage === 0 || isLoading}
                onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
              >
                Trước
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={currentPage >= totalPages - 1 || isLoading}
                onClick={() => setCurrentPage((p) => p + 1)}
                rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              >
                Tiếp theo
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Confirmation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedCandidate?.status === 'ACTIVE' ? 'Khóa tài khoản ứng viên' : 'Mở khóa tài khoản ứng viên'}
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300 leading-relaxed">
            Bạn có chắc chắn muốn {selectedCandidate?.status === 'ACTIVE' ? 'khóa' : 'mở khóa'} tài khoản của ứng viên{' '}
            <strong className="text-white">{selectedCandidate?.fullName}</strong> ({selectedCandidate?.email}) không?
          </p>

          <p className="text-xs text-slate-400 bg-slate-800/60 p-3 rounded-xl border border-slate-800">
            {selectedCandidate?.status === 'ACTIVE'
              ? 'Khi bị khóa, ứng viên này sẽ không thể đăng nhập hoặc tạo phiên phỏng vấn mới.'
              : 'Sau khi mở khóa, ứng viên có thể đăng nhập và sử dụng hệ thống bình thường.'}
          </p>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isUpdating}>
              Hủy bỏ
            </Button>
            <Button
              variant={selectedCandidate?.status === 'ACTIVE' ? 'danger' : 'primary'}
              onClick={handleToggleLockStatus}
              isLoading={isUpdating}
            >
              {selectedCandidate?.status === 'ACTIVE' ? 'Xác nhận khóa' : 'Mở khóa ngay'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
