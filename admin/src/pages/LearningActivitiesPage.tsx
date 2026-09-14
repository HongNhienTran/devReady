import React, { useState, useEffect, useCallback } from 'react';
import { LearningMonitorStatCards } from '@/components/learning-monitor/LearningMonitorStatCards';
import { LearningMonitorAnalyticsChart } from '@/components/learning-monitor/LearningMonitorAnalyticsChart';
import { LearningMonitorFilterBar } from '@/components/learning-monitor/LearningMonitorFilterBar';
import { LearningMonitorTable, CandidateLearningRecord } from '@/components/learning-monitor/LearningMonitorTable';
import { LearningCandidateDetailModal } from '@/components/learning-monitor/LearningCandidateDetailModal';
import { exportUtils, ExportColumn } from '@/utils/exportUtils';
import { adminLearningMonitorService, LearningMonitorStats } from '@/services/adminLearningMonitorService';

export const LearningActivitiesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [streakFilter, setStreakFilter] = useState('ALL');
  const [positionFilter, setPositionFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedRecord, setSelectedRecord] = useState<CandidateLearningRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [stats, setStats] = useState<LearningMonitorStats>({
    activeStreakCandidates: 0,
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
        search: searchQuery.trim() || undefined,
        streakFilter,
        positionFilter,
        page: currentPage,
        size: 10,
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
  }, [searchQuery, streakFilter, positionFilter, currentPage]);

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
    { header: 'Chuỗi học liên tục (Streak ngày)', key: 'streak' },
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
      {/* 1. KPI Stats loaded from DB */}
      <LearningMonitorStatCards stats={stats} />

      {/* 2. Learning Analytics Charts */}
      <LearningMonitorAnalyticsChart records={records} />

      {/* 3. Filter Bar */}
      <LearningMonitorFilterBar
        totalCandidates={totalElements}
        onRefresh={handleRefresh}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setCurrentPage(0);
        }}
        streakFilter={streakFilter}
        onStreakChange={(s) => {
          setStreakFilter(s);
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

      {/* 4. Learners Data Table loaded from DB */}
      <LearningMonitorTable
        records={records}
        isLoading={isLoading}
        onViewDetail={setSelectedRecord}
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        onPageChange={setCurrentPage}
      />

      {/* 5. Candidate Learning History Modal */}
      <LearningCandidateDetailModal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        record={selectedRecord}
      />
    </div>
  );
};
