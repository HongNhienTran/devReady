import React, { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LearningMonitorStatCards } from '@/components/learning-monitor/LearningMonitorStatCards';
import { LearningMonitorAnalyticsChart } from '@/components/learning-monitor/LearningMonitorAnalyticsChart';
import { LearningMonitorFilterBar } from '@/components/learning-monitor/LearningMonitorFilterBar';
import { LearningMonitorTable, CandidateLearningRecord } from '@/components/learning-monitor/LearningMonitorTable';
import { exportUtils, ExportColumn } from '@/utils/exportUtils';
import { adminLearningMonitorService, LearningMonitorStats } from '@/services/adminLearningMonitorService';
import { useResponsivePageSize } from '@/hooks/useResponsivePageSize';

export const LearningActivitiesPage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const isListView = location.pathname === '/learning-monitor/list';
  const [searchQuery, setSearchQuery] = useState('');
  const [positionFilter, setPositionFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(0);
  const pageSize = useResponsivePageSize({ rowHeight: 68, reservedHeight: 370, min: 5, max: 14 });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    setCurrentPage(0);
  }, [pageSize]);

  const [stats, setStats] = useState<LearningMonitorStats>({
    totalFlashcardsReviewed: 0,
    quizzesCompleted: 0,
    averageQuizScore: 0,
    retentionRate: 0,
  });

  const [records, setRecords] = useState<CandidateLearningRecord[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Fetch KPI statistics from database
  const fetchStats = useCallback(async () => {
    try {
      const res = await adminLearningMonitorService.getMonitorStats();
      if (res?.data) {
        setStats(res.data);
      }
    } catch (err) {
      console.error('Lỗi khi tải thống kê học tập:', err);
    }
  }, []);

  // Fetch learners list from database
  const fetchLearners = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminLearningMonitorService.getLearners({
        search: isListView ? (searchQuery.trim() || undefined) : undefined,
        positionFilter: isListView ? positionFilter : 'ALL',
        page: isListView ? currentPage : 0,
        size: isListView ? pageSize : 500,
      });

      if (res?.data?.content) {
        setRecords(res.data.content);
        setTotalPages(res.data.totalPages || 1);
        setTotalElements(res.data.totalElements || res.data.content.length);
      } else {
        setRecords([]);
        setTotalPages(1);
        setTotalElements(0);
      }
    } catch (err) {
      console.error('Lỗi khi tải danh sách học viên:', err);
      setRecords([]);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery, positionFilter, currentPage, pageSize, isListView]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    fetchLearners();
  }, [fetchLearners]);

  const handleRefresh = () => {
    fetchStats();
    fetchLearners();
  };

  // Export Columns definition
  const learningExportColumns: ExportColumn<CandidateLearningRecord>[] = [
    { header: 'ID Học viên', key: 'id' },
    { header: 'Họ và tên', key: 'fullName' },
    { header: 'Email', key: 'email' },
    { header: 'Vị trí mục tiêu', key: 'targetPosition' },
    { header: 'Số thẻ Flashcard đã học', key: 'totalFlashcardsLearned' },
    {
      header: 'Độ thành thạo Flashcard (%)',
      key: 'flashcardMasteryPct',
      formatter: (r) => `${r.flashcardMasteryPct}%`,
    },
    { header: 'Số bài thi Quiz đã làm', key: 'totalQuizzesTaken' },
    {
      header: 'Điểm Quiz trung bình (/100)',
      key: 'averageQuizScore',
      formatter: (r) => r.averageQuizScore.toFixed(1),
    },
    {
      header: 'Trạng thái học tập',
      key: 'statusLevel',
      formatter: (r) =>
        r.statusLevel === 'DILIGENT'
          ? 'Chăm chỉ (Diligent)'
          : r.statusLevel === 'ACTIVE'
          ? 'Đang hoạt động (Active)'
          : 'Cần nhắc nhở (Needs Reminder)',
    },
    { header: 'Hoạt động lần cuối', key: 'lastActiveAt' },
  ];

  const handleExportExcel = () => {
    exportUtils.exportToExcel(
      records,
      learningExportColumns,
      'Bao_cao_giam_sat_hoc_tap_DevReady',
      'Giám sát học tập'
    );
  };

  const handleExportCsv = () => {
    exportUtils.exportToCsv(
      records,
      learningExportColumns,
      'Bao_cao_giam_sat_hoc_tap_DevReady'
    );
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {!isListView ? (
        <>
          {/* 1. KPI Stats loaded from DB */}
          <LearningMonitorStatCards stats={stats} />

          {/* 2. Learning Analytics Charts */}
          <LearningMonitorAnalyticsChart records={records} />

          {/* 3. Link chuyển sang trang Danh sách chi tiết */}
          <div className="flex justify-end">
            <Link
              to="/learning-monitor/list"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-xs transition"
            >
              <span>Xem danh sách tiến độ học tập ({totalElements})</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </>
      ) : (
        <>
          <div>
            <Link
              to="/learning-monitor"
              className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-blue-600 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Quay lại thống kê học tập</span>
            </Link>
          </div>

          {/* Filter Bar */}
          <LearningMonitorFilterBar
            totalCandidates={totalElements}
            onRefresh={handleRefresh}
            searchQuery={searchQuery}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setCurrentPage(0);
            }}
            positionFilter={positionFilter}
            onPositionChange={(p) => {
              setPositionFilter(p);
              setCurrentPage(0);
            }}
            onExportExcel={handleExportExcel}
            onExportCsv={handleExportCsv}
          />

          {/* Learners Data Table loaded from DB */}
          <LearningMonitorTable
            records={records}
            isLoading={isLoading}
            onViewDetail={(record) => navigate(`/learning-monitor/${record.id}`)}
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
