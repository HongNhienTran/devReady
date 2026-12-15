import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { adminInterviewService } from '@/services/adminInterviewService';
import { AdminInterviewSession } from '@/types';
import { InterviewStatCards } from '@/components/interviews/InterviewStatCards';
import { InterviewAnalyticsChart } from '@/components/interviews/InterviewAnalyticsChart';
import { InterviewFilterBar } from '@/components/interviews/InterviewFilterBar';
import { InterviewTable } from '@/components/interviews/InterviewTable';
import { exportUtils, ExportColumn } from '@/utils/exportUtils';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';

export const InterviewsPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isListView = location.pathname === '/interviews/list';
  const [sessions, setSessions] = useState<AdminInterviewSession[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = useResponsivePageSize({ rowHeight: 68, reservedHeight: 370, min: 5, max: 14 });
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  useEffect(() => {
    setCurrentPage(0);
  }, [pageSize]);

  const loadSessions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminInterviewService.getInterviewSessions({
        page: isListView ? currentPage : 0,
        size: isListView ? pageSize : 500,
        search: isListView ? (searchQuery.trim() || undefined) : undefined,
        status: isListView && statusFilter !== 'ALL' ? statusFilter : undefined,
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
  }, [isListView, currentPage, pageSize, searchQuery, statusFilter]);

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
      {!isListView ? (
        <>
          {/* 1. Stat Cards */}
          <InterviewStatCards sessions={sessions} totalElements={totalElements} />

          {/* 2. Analytics Charts */}
          <InterviewAnalyticsChart sessions={sessions} />

          {/* 3. Link chuyển sang trang Danh sách chi tiết */}
          <div className="flex justify-end">
            <Link
              to="/interviews/list"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-xs transition"
            >
              <span>Xem danh sách phiên phỏng vấn ({totalElements})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </>
      ) : (
        <>
          <div>
            <Link
              to="/interviews"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-blue-600 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại thống kê phỏng vấn</span>
            </Link>
          </div>

          {/* Top Filter & Control Bar */}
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

          {/* Data Table */}
          <InterviewTable
            sessions={sessions}
            isLoading={isLoading}
            onViewDetail={(id) => navigate(`/interviews/${id}`)}
            currentPage={currentPage}
            totalPages={totalPages}
            totalElements={totalElements}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
};
