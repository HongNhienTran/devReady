import React, { useState, useEffect, useCallback } from 'react';
import { adminCvService } from '@/services/adminCvService';
import { AdminCvEvaluationItem, AdminCvEvaluationDetail } from '@/types';
import { CvEvaluationFilterBar } from '@/components/cv/CvEvaluationFilterBar';
import { CvEvaluationAnalyticsChart } from '@/components/cv/CvEvaluationAnalyticsChart';
import { CvEvaluationTable } from '@/components/cv/CvEvaluationTable';
import { CvEvaluationDetailModal } from '@/components/cv/CvEvaluationDetailModal';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { exportUtils, ExportColumn } from '@/utils/exportUtils';
import {
  FileText,
  Award,
  TrendingUp,
  Users,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';

export const CvEvaluationsPage: React.FC = () => {
  const [evaluations, setEvaluations] = useState<AdminCvEvaluationItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('ALL');
  const [levelFilter, setLevelFilter] = useState('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Detail Modal State
  const [selectedEvaluation, setSelectedEvaluation] = useState<AdminCvEvaluationDetail | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  // Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; fileName: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadEvaluations = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminCvService.getCvEvaluations({
        page: currentPage,
        size: pageSize,
        search: searchQuery.trim() || undefined,
        position: positionFilter === 'ALL' ? undefined : positionFilter,
        level: levelFilter === 'ALL' ? undefined : levelFilter,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setEvaluations(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load CV evaluations:', e);
      setEvaluations([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, positionFilter, levelFilter]);

  useEffect(() => {
    loadEvaluations();
  }, [loadEvaluations]);

  const handleOpenDetail = async (id: string) => {
    setIsDetailOpen(true);
    setIsDetailLoading(true);
    try {
      const res = await adminCvService.getCvEvaluationDetail(id);
      if (res.data) {
        setSelectedEvaluation(res.data);
      }
    } catch (e) {
      console.error('Failed to fetch CV evaluation detail:', e);
    } finally {
      setIsDetailLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await adminCvService.deleteCvEvaluation(deleteTarget.id);
      setToastMessage(`Đã xóa lượt chấm CV "${deleteTarget.fileName}" thành công!`);
      setTimeout(() => setToastMessage(null), 4000);
      setDeleteTarget(null);
      loadEvaluations();
    } catch (e) {
      console.error('Failed to delete CV evaluation:', e);
    } finally {
      setIsDeleting(false);
    }
  };

  // Compute summary stats from current evaluations
  const averageScore = evaluations.length
    ? (
        evaluations.reduce((acc, curr) => acc + (curr.score ?? 0), 0) / evaluations.length
      ).toFixed(1)
    : '0.0';

  const averageTechMatch = evaluations.length
    ? (
        evaluations.reduce((acc, curr) => acc + (curr.techMatchPercentage ?? 0), 0) /
        evaluations.length
      ).toFixed(0)
    : '0';

  const uniqueCandidates = new Set(evaluations.map((e) => e.candidateId)).size;

  // Export Columns definition
  const cvExportColumns: ExportColumn<AdminCvEvaluationItem>[] = [
    { header: 'ID Lượt chấm', key: 'id' },
    { header: 'Họ tên ứng viên', key: 'candidateName' },
    { header: 'Email ứng viên', key: 'candidateEmail' },
    { header: 'Tên File CV', key: 'fileName' },
    { header: 'Vị trí mục tiêu', key: 'targetPosition', formatter: (r) => r.targetPosition || 'N/A' },
    { header: 'Cấp bậc mục tiêu', key: 'targetLevel', formatter: (r) => r.targetLevel || 'Fresher' },
    {
      header: 'Điểm ATS (/100)',
      key: 'score',
      formatter: (r) => (r.score !== undefined ? r.score.toFixed(1) : 'Chưa có'),
    },
    {
      header: 'Điểm Định dạng Format (%)',
      key: 'formatScore',
      formatter: (r) => (r.formatScore !== undefined ? `${r.formatScore.toFixed(0)}%` : 'N/A'),
    },
    {
      header: 'Điểm Kỹ năng Skills (%)',
      key: 'skillsScore',
      formatter: (r) => (r.skillsScore !== undefined ? `${r.skillsScore.toFixed(0)}%` : 'N/A'),
    },
    {
      header: 'Điểm Kinh nghiệm Exp (%)',
      key: 'experienceScore',
      formatter: (r) => (r.experienceScore !== undefined ? `${r.experienceScore.toFixed(0)}%` : 'N/A'),
    },
    {
      header: 'Điểm Tác động Impact (%)',
      key: 'impactScore',
      formatter: (r) => (r.impactScore !== undefined ? `${r.impactScore.toFixed(0)}%` : 'N/A'),
    },
    {
      header: 'Độ khớp Tech Stack (%)',
      key: 'techMatchPercentage',
      formatter: (r) =>
        r.techMatchPercentage !== undefined ? `${r.techMatchPercentage.toFixed(0)}%` : 'N/A',
    },
    {
      header: 'Thời gian phân tích',
      key: 'analyzedAt',
      formatter: (r) => (r.analyzedAt ? new Date(r.analyzedAt).toLocaleString('vi-VN') : 'N/A'),
    },
  ];

  const handleExportExcel = () => {
    exportUtils.exportToExcel(
      evaluations,
      cvExportColumns,
      'Bao_cao_phan_tich_CV_ATS_DevReady',
      'Đánh giá CV ATS'
    );
  };

  const handleExportCsv = () => {
    exportUtils.exportToCsv(
      evaluations,
      cvExportColumns,
      'Bao_cao_phan_tich_CV_ATS_DevReady'
    );
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Toast alert */}
      {toastMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2 shadow-xs animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          {toastMessage}
        </div>
      )}

      {/* Top Stat Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-white border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Tổng lượt chấm CV</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{totalElements}</h3>
            </div>
            <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100">
              <FileText className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Dữ liệu phân tích AI toàn hệ thống</p>
        </Card>

        <Card className="p-4 bg-white border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Điểm ATS trung bình</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                {averageScore}
                <span className="text-xs font-normal text-slate-400"> / 100</span>
              </h3>
            </div>
            <div className="p-3 rounded-2xl bg-amber-50 text-amber-600 border border-amber-100">
              <Award className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Đánh giá theo chuẩn ATS quốc tế</p>
        </Card>

        <Card className="p-4 bg-white border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Khớp Tech Stack TB</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">
                {averageTechMatch}%
              </h3>
            </div>
            <div className="p-3 rounded-2xl bg-emerald-50 text-emerald-600 border border-emerald-100">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Độ trùng khớp kỹ năng mục tiêu</p>
        </Card>

        <Card className="p-4 bg-white border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Ứng viên đã chấm CV</p>
              <h3 className="text-2xl font-black text-slate-900 mt-1">{uniqueCandidates}</h3>
            </div>
            <div className="p-3 rounded-2xl bg-purple-50 text-purple-600 border border-purple-100">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <p className="text-[11px] text-slate-400 mt-2">Ứng viên tích cực tối ưu hồ sơ</p>
        </Card>
      </div>

      {/* CV Evaluation Analytics Charts */}
      <CvEvaluationAnalyticsChart evaluations={evaluations} />

      {/* Filter Bar */}
      <CvEvaluationFilterBar
        totalElements={totalElements}
        onRefresh={loadEvaluations}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(0);
        }}
        positionFilter={positionFilter}
        onPositionChange={(val) => {
          setPositionFilter(val);
          setCurrentPage(0);
        }}
        levelFilter={levelFilter}
        onLevelChange={(val) => {
          setLevelFilter(val);
          setCurrentPage(0);
        }}
        onExportExcel={handleExportExcel}
        onExportCsv={handleExportCsv}
      />

      {/* Table */}
      <CvEvaluationTable
        evaluations={evaluations}
        isLoading={isLoading}
        onViewDetail={handleOpenDetail}
        onDelete={(id, fileName) => setDeleteTarget({ id, fileName })}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
      />

      {/* Detail Modal */}
      <CvEvaluationDetailModal
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedEvaluation(null);
        }}
        evaluation={selectedEvaluation}
        isLoading={isDetailLoading}
      />

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xóa lượt phân tích CV"
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-rose-50 text-rose-800 border border-rose-100">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-xs">
              Bạn có chắc chắn muốn xóa bản ghi phân tích CV <strong>"{deleteTarget?.fileName}"</strong>? Hành động này không thể hoàn tác.
            </p>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setDeleteTarget(null)}
              className="text-xs"
            >
              Hủy bỏ
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleDeleteConfirm}
              isLoading={isDeleting}
              className="text-xs"
            >
              Xác nhận xóa
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
