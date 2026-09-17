import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminCandidateService } from '@/services/adminCandidateService';
import { CandidateItem } from '@/types';
import { CandidateStatCards } from '@/components/candidates/CandidateStatCards';
import { CandidateDistributionChart } from '@/components/candidates/CandidateDistributionChart';
import { CandidateFilterBar } from '@/components/candidates/CandidateFilterBar';
import { CandidateTable } from '@/components/candidates/CandidateTable';
import { CandidateStatusModal } from '@/components/candidates/CandidateStatusModal';
import { exportUtils, ExportColumn } from '@/utils/exportUtils';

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

  // Export Columns definition
  const candidateExportColumns: ExportColumn<CandidateItem>[] = [
    { header: 'ID', key: 'id' },
    { header: 'Họ và tên', key: 'fullName' },
    { header: 'Email', key: 'email' },
    { header: 'Số điện thoại', key: 'phone', formatter: (r) => r.phone || 'N/A' },
    { header: 'Trạng thái', key: 'status', formatter: (r) => (r.status === 'ACTIVE' ? 'Hoạt động' : 'Bị khóa') },
    { header: 'Định hướng nghề nghiệp', key: 'careerGoal', formatter: (r) => r.careerGoal || 'N/A' },
    { header: 'Vị trí mong muốn', key: 'positionGoal', formatter: (r) => r.positionGoal || 'N/A' },
    {
      header: 'Học vấn',
      key: 'education',
      formatter: (r) => {
        if (!r.education) return 'N/A';
        try {
          const p = JSON.parse(r.education);
          if (p && typeof p === 'object') {
            return [p.degree, p.school, p.major ? `(${p.major})` : ''].filter(Boolean).join(' - ') || 'N/A';
          }
        } catch {}
        return r.education;
      },
    },
    {
      header: 'Kinh nghiệm',
      key: 'experience',
      formatter: (r) => {
        if (!r.experience) return 'N/A';
        try {
          const p = JSON.parse(r.experience);
          if (Array.isArray(p)) {
            if (p.length === 0) return 'Chưa có';
            return p.map((i: any) => `${i.position?.replace(/_/g, ' ') || 'Vị trí'} (${i.level || 'Kinh nghiệm'}) - ${i.durationNumber || 1} ${i.durationUnit === 'YEAR' ? 'năm' : 'tháng'}`).join('; ') || 'N/A';
          }
        } catch {}
        return r.experience;
      },
    },
    { header: 'Số phiên phỏng vấn AI', key: 'totalInterviews', formatter: (r) => r.totalInterviews ?? 0 },
    { header: 'Số lượt chấm CV ATS', key: 'totalCvEvaluations', formatter: (r) => r.totalCvEvaluations ?? 0 },
    {
      header: 'Ngày đăng ký',
      key: 'createdAt',
      formatter: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleDateString('vi-VN') : 'N/A'),
    },
  ];

  const handleExportExcel = () => {
    exportUtils.exportToExcel(
      candidates,
      candidateExportColumns,
      'Bao_cao_danh_sach_ung_vien_DevReady',
      'Ứng viên'
    );
  };

  const handleExportCsv = () => {
    exportUtils.exportToCsv(
      candidates,
      candidateExportColumns,
      'Bao_cao_danh_sach_ung_vien_DevReady'
    );
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. Stat Summary Cards */}
      <CandidateStatCards candidates={candidates} totalElements={totalElements} />

      {/* 2. Candidate Distribution Charts */}
      <CandidateDistributionChart candidates={candidates} />

      {/* 3. Top Filter & Control Bar */}
      <CandidateFilterBar
        totalElements={totalElements}
        onRefresh={loadCandidates}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setCurrentPage(0);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setCurrentPage(0);
        }}
        careerFilter={careerFilter}
        onCareerChange={(val) => {
          setCareerFilter(val);
          setCurrentPage(0);
        }}
        onExportExcel={handleExportExcel}
        onExportCsv={handleExportCsv}
      />

      {/* 4. Candidates Data Table */}
      <CandidateTable
        candidates={candidates}
        isLoading={isLoading}
        onViewCandidate={(id) => navigate(`/candidates/${id}`)}
        onToggleStatusClick={(cand) => {
          setSelectedCandidate(cand);
          setIsModalOpen(true);
        }}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
      />

      {/* 5. Confirmation Modal */}
      <CandidateStatusModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        candidate={selectedCandidate}
        onConfirm={handleToggleLockStatus}
        isUpdating={isUpdating}
      />
    </div>
  );
};
