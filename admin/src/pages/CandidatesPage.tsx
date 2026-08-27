import React, { useState, useEffect } from 'react';
import {
  Search,
  Filter,
  Eye,
  Briefcase,
  Mail,
  Lock,
  Unlock,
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
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Action Modal
  const [selectedCandidate, setSelectedCandidate] = useState<CandidateItem | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    loadCandidates();
  }, [statusFilter]);

  const loadCandidates = async () => {
    setIsLoading(true);
    try {
      const res = await adminCandidateService.getCandidates({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      });
      if (res.data?.items) {
        setCandidates(res.data.items);
      }
    } catch (err) {
      // Fallback mockup data if API is empty
      setCandidates([
        {
          id: 'c1',
          email: 'an.hoang@gmail.com',
          fullName: 'Hoàng Văn An',
          phone: '0912345678',
          status: 'ACTIVE',
          careerGoal: 'SOFTWARE_ENGINEERING',
          positionGoal: 'BACKEND_DEVELOPER',
          education: 'Đại học Bách Khoa TP.HCM',
          experience: '2 năm làm việc với Spring Boot & Java',
          totalInterviews: 5,
          totalCvEvaluations: 3,
          createdAt: '2026-08-20T10:00:00Z',
        },
        {
          id: 'c2',
          email: 'linh.tran@gmail.com',
          fullName: 'Trần Thùy Linh',
          phone: '0987654321',
          status: 'ACTIVE',
          careerGoal: 'SOFTWARE_ENGINEERING',
          positionGoal: 'FRONTEND_DEVELOPER',
          education: 'Đại học Công Nghệ Thông Tin (UIT)',
          experience: '1.5 năm làm việc với React & TypeScript',
          totalInterviews: 8,
          totalCvEvaluations: 4,
          createdAt: '2026-08-22T14:30:00Z',
        },
        {
          id: 'c3',
          email: 'duc.nguyen@gmail.com',
          fullName: 'Nguyễn Minh Đức',
          phone: '0903112233',
          status: 'ACTIVE',
          careerGoal: 'DATA_AI',
          positionGoal: 'AI_ENGINEER',
          education: 'Đại học Khoa Học Tự Nhiên',
          experience: 'Fresher AI & Python',
          totalInterviews: 2,
          totalCvEvaluations: 1,
          createdAt: '2026-08-25T09:15:00Z',
        },
        {
          id: 'c4',
          email: 'quoc.bao@gmail.com',
          fullName: 'Lê Quốc Bảo',
          phone: '0944556677',
          status: 'LOCKED',
          careerGoal: 'CLOUD_DEVOPS',
          positionGoal: 'DEVOPS_ENGINEER',
          education: 'Đại học FPT',
          experience: 'DevOps Intern',
          totalInterviews: 1,
          totalCvEvaluations: 0,
          createdAt: '2026-08-15T11:00:00Z',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleLockStatus = async (cand: CandidateItem) => {
    const nextStatus = cand.status === 'ACTIVE' ? 'LOCKED' : 'ACTIVE';
    try {
      await adminCandidateService.updateCandidateStatus(cand.id, nextStatus);
    } catch (e) {
      // update local
    }
    setCandidates((prev) =>
      prev.map((c) => (c.id === cand.id ? { ...c, status: nextStatus } : c))
    );
    setIsModalOpen(false);
  };

  const filteredCandidates = candidates.filter((c) => {
    const matchesSearch =
      c.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Quản lý Ứng viên & Người dùng
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Xem hồ sơ, kiểm soát tài khoản và theo dõi lịch sử phỏng vấn của ứng viên
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="primary">{filteredCandidates.length} ứng viên</Badge>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:max-w-md">
            <Input
              placeholder="Tìm kiếm theo tên, email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-2xs"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động (Active)</option>
              <option value="LOCKED">Đang bị khóa (Locked)</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Candidates Data Table */}
      <Card className="p-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-100/75 dark:bg-slate-800/60 text-xs uppercase font-bold text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="px-6 py-4">Ứng viên</th>
                <th className="px-6 py-4">Vị trí mục tiêu</th>
                <th className="px-6 py-4">Hoạt động</th>
                <th className="px-6 py-4">Trạng thái</th>
                <th className="px-6 py-4 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800/80">
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="py-12 text-center">
                    <span className="w-8 h-8 inline-block border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
                  </td>
                </tr>
              ) : (
                filteredCandidates.map((cand) => (
                <tr key={cand.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition">
                  {/* Candidate Profile */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-brand-500/10 text-brand-600 dark:text-brand-400 font-bold flex items-center justify-center shrink-0">
                        {cand.fullName.charAt(0)}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 dark:text-white">{cand.fullName}</p>
                        <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                          <Mail className="w-3 h-3" /> {cand.email}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Position */}
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800 dark:text-slate-200">
                      <Briefcase className="w-3.5 h-3.5 text-brand-500" />
                      {cand.positionGoal || 'Chưa thiết lập'}
                    </span>
                    <p className="text-xs text-slate-400 mt-0.5">{cand.education || 'N/A'}</p>
                  </td>

                  {/* Activity Stats */}
                  <td className="px-6 py-4">
                    <div className="space-y-1 text-xs">
                      <span className="font-medium text-purple-600 dark:text-purple-400 block">
                        • {cand.totalInterviews} buổi phỏng vấn
                      </span>
                      <span className="font-medium text-sky-600 dark:text-sky-400 block">
                        • {cand.totalCvEvaluations} lượt đánh giá CV
                      </span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="px-6 py-4">
                    {cand.status === 'ACTIVE' ? (
                      <Badge variant="success">Hoạt động</Badge>
                    ) : (
                      <Badge variant="danger">Bị khóa</Badge>
                    )}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => navigate(`/candidates/${cand.id}`)}
                        className="p-2 rounded-xl text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                        title="Xem chi tiết hồ sơ"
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
                          cand.status === 'ACTIVE'
                            ? 'text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30'
                            : 'text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                        }`}
                        title={cand.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa tài khoản'}
                      >
                        {cand.status === 'ACTIVE' ? (
                          <Lock className="w-4 h-4" />
                        ) : (
                          <Unlock className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Lock/Unlock Confirmation Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedCandidate?.status === 'ACTIVE' ? 'Khóa tài khoản ứng viên' : 'Mở khóa tài khoản ứng viên'}
        maxWidth="md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
            Bạn có chắc chắn muốn {selectedCandidate?.status === 'ACTIVE' ? 'khóa' : 'mở khóa'} tài khoản của ứng viên{' '}
            <strong>{selectedCandidate?.fullName}</strong> ({selectedCandidate?.email}) không?
          </p>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Hủy bỏ
            </Button>
            <Button
              variant={selectedCandidate?.status === 'ACTIVE' ? 'danger' : 'primary'}
              onClick={() => selectedCandidate && handleToggleLockStatus(selectedCandidate)}
            >
              {selectedCandidate?.status === 'ACTIVE' ? 'Khóa tài khoản' : 'Mở khóa ngay'}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
