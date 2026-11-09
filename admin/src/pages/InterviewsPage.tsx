import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminInterviewService } from '@/services/adminInterviewService';
import { AdminInterviewSession } from '@/types';
import { InterviewStatCards } from '@/components/interviews/InterviewStatCards';
import { InterviewAnalyticsChart } from '@/components/interviews/InterviewAnalyticsChart';
import { InterviewFilterBar } from '@/components/interviews/InterviewFilterBar';
import { InterviewTable } from '@/components/interviews/InterviewTable';
import { exportUtils, ExportColumn } from '@/utils/exportUtils';

export const InterviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [sessions, setSessions] = useState<AdminInterviewSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminInterviewService.getInterviewSessions({
        page: currentPage,
        size: pageSize,
        search: searchQuery.trim() || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setSessions(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load interview sessions:', e);
      setSessions([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, searchQuery, statusFilter]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  // Export Columns definition
  const interviewExportColumns: ExportColumn<AdminInterviewSession>[] = [
    { header: 'ID Phiên', key: 'id' },
    { header: 'Họ tên ứng viên', key: 'candidateName' },
    { header: 'Email ứng viên', key: 'candidateEmail' },
    { header: 'Vị trí phỏng vấn', key: 'position' },
    { header: 'Cấp bậc mục tiêu', key: 'targetLevel' },
    {
      header: 'Hình thức phỏng vấn',
      key: 'interviewType',
      formatter: (r) => (r.interviewType === 'VIDEO' ? 'Video Mock' : 'Text Chat'),
    },
    {
      header: 'Trạng thái',
      key: 'status',
      formatter: (r) => {
        switch (r.status) {
          case 'COMPLETED':
            return 'Hoàn thành';
          case 'IN_PROGRESS':
            return 'Đang diễn ra';
          case 'CANCELLED':
            return 'Đã hủy';
          case 'INITIALIZED':
          default:
            return 'Chờ bắt đầu';
        }
      },
    },
    {
      header: 'Điểm số AI (/100)',
      key: 'overallScore',
      formatter: (r) => (r.overallScore !== undefined ? r.overallScore.toFixed(1) : 'Chưa có điểm'),
    },
    {
      header: 'Thời lượng (giây)',
      key: 'durationSeconds',
      formatter: (r) => (r.durationSeconds ? `${r.durationSeconds}s` : 'N/A'),
    },
    {
      header: 'Thời gian tạo',
      key: 'createdAt',
      formatter: (r) => (r.createdAt ? new Date(r.createdAt).toLocaleString('vi-VN') : 'N/A'),
    },
  ];

  const handleExportExcel = () => {
    exportUtils.exportToExcel(
      sessions,
      interviewExportColumns,
      'Bao_cao_phien_phong_van_AI_DevReady',
      'Phiên phỏng vấn'
    );
  };

  const handleExportCsv = () => {
    exportUtils.exportToCsv(
      sessions,
      interviewExportColumns,
      'Bao_cao_phien_phong_van_AI_DevReady'
    );
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* 1. Stat Cards */}
      <InterviewStatCards sessions={sessions} totalElements={totalElements} />

      {/* 2. Analytics Charts */}
      <InterviewAnalyticsChart sessions={sessions} />

      {/* 3. Top Filter & Control Bar */}
      <InterviewFilterBar
        totalElements={totalElements}
        onRefresh={loadSessions}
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
        onExportExcel={handleExportExcel}
        onExportCsv={handleExportCsv}
        onManageSampleJds={() => navigate('/knowledge')}
      />

      {/* 4. Data Table */}
      <InterviewTable
        sessions={sessions}
        isLoading={isLoading}
        onViewDetail={(id) => navigate(`/interviews/${id}`)}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
      />
    </div>
  );
};
