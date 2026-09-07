import React, { useState, useMemo } from 'react';
import { LearningMonitorStatCards } from '@/components/learning-monitor/LearningMonitorStatCards';
import { LearningMonitorFilterBar } from '@/components/learning-monitor/LearningMonitorFilterBar';
import { LearningMonitorTable, CandidateLearningRecord } from '@/components/learning-monitor/LearningMonitorTable';
import { LearningCandidateDetailModal } from '@/components/learning-monitor/LearningCandidateDetailModal';

export const LearningActivitiesPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [streakFilter, setStreakFilter] = useState('ALL');
  const [positionFilter, setPositionFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(0);
  const [selectedRecord, setSelectedRecord] = useState<CandidateLearningRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Sample learner data reflecting real platform usage
  const initialRecords: CandidateLearningRecord[] = [
    {
      id: '1',
      fullName: 'Trần Hồng Nhiên',
      email: 'nhien.tran@devready.vn',
      targetPosition: 'Backend Developer (Java/Spring Boot)',
      streak: 12,
      totalFlashcardsLearned: 68,
      flashcardMasteryPct: 92,
      totalQuizzesTaken: 15,
      averageQuizScore: 88.5,
      lastActiveAt: '10 phút trước',
      statusLevel: 'DILIGENT',
    },
    {
      id: '2',
      fullName: 'Nguyễn Văn An',
      email: 'an.nguyen@gmail.com',
      targetPosition: 'Frontend Developer (React/TypeScript)',
      streak: 7,
      totalFlashcardsLearned: 45,
      flashcardMasteryPct: 84,
      totalQuizzesTaken: 10,
      averageQuizScore: 82.0,
      lastActiveAt: '1 giờ trước',
      statusLevel: 'DILIGENT',
    },
    {
      id: '3',
      fullName: 'Lê Minh Tuấn',
      email: 'tuan.le@outlook.com',
      targetPosition: 'Fullstack Developer',
      streak: 4,
      totalFlashcardsLearned: 38,
      flashcardMasteryPct: 76,
      totalQuizzesTaken: 8,
      averageQuizScore: 75.5,
      lastActiveAt: 'Hôm qua, 18:30',
      statusLevel: 'ACTIVE',
    },
    {
      id: '4',
      fullName: 'Phạm Thị Thảo',
      email: 'thao.pham@gmail.com',
      targetPosition: 'DevOps & Cloud Engineer',
      streak: 3,
      totalFlashcardsLearned: 29,
      flashcardMasteryPct: 70,
      totalQuizzesTaken: 6,
      averageQuizScore: 79.0,
      lastActiveAt: 'Hôm qua, 21:10',
      statusLevel: 'ACTIVE',
    },
    {
      id: '5',
      fullName: 'Hoàng Quốc Bảo',
      email: 'bao.hoang@tech.vn',
      targetPosition: 'Backend Developer (Node.js/Go)',
      streak: 0,
      totalFlashcardsLearned: 15,
      flashcardMasteryPct: 45,
      totalQuizzesTaken: 3,
      averageQuizScore: 58.0,
      lastActiveAt: '4 ngày trước',
      statusLevel: 'NEEDS_REMINDER',
    },
    {
      id: '6',
      fullName: 'Đỗ Thùy Linh',
      email: 'linh.do@gmail.com',
      targetPosition: 'Frontend Developer (Vue/Next.js)',
      streak: 9,
      totalFlashcardsLearned: 54,
      flashcardMasteryPct: 88,
      totalQuizzesTaken: 12,
      averageQuizScore: 84.0,
      lastActiveAt: '2 giờ trước',
      statusLevel: 'DILIGENT',
    },
  ];

  const filteredRecords = useMemo(() => {
    return initialRecords.filter((r) => {
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = r.fullName.toLowerCase().includes(q);
        const matchEmail = r.email.toLowerCase().includes(q);
        if (!matchName && !matchEmail) return false;
      }

      // Streak filter
      if (streakFilter === 'STREAK_7' && r.streak < 7) return false;
      if (streakFilter === 'STREAK_3' && r.streak < 3) return false;
      if (streakFilter === 'STREAK_ACTIVE' && r.streak < 1) return false;
      if (streakFilter === 'STREAK_BROKEN' && r.streak > 0) return false;

      // Position filter
      if (positionFilter !== 'ALL') {
        if (!r.targetPosition.toUpperCase().includes(positionFilter)) return false;
      }

      return true;
    });
  }, [searchQuery, streakFilter, positionFilter]);

  const handleRefresh = () => {
    setIsLoading(true);
    setTimeout(() => setIsLoading(false), 300);
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* KPI Stats */}
      <LearningMonitorStatCards
        stats={{
          activeStreakCandidates: 4,
          totalFlashcardsReviewed: 1280,
          quizzesCompleted: 340,
          averageQuizScore: 78.2,
          retentionRate: 86,
        }}
      />

      {/* Filter Bar */}
      <LearningMonitorFilterBar
        totalCandidates={filteredRecords.length}
        onRefresh={handleRefresh}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        streakFilter={streakFilter}
        onStreakChange={setStreakFilter}
        positionFilter={positionFilter}
        onPositionChange={setPositionFilter}
      />

      {/* Learners Data Table */}
      <LearningMonitorTable
        records={filteredRecords}
        isLoading={isLoading}
        onViewDetail={setSelectedRecord}
        currentPage={currentPage}
        totalPages={1}
        totalElements={filteredRecords.length}
        onPageChange={setCurrentPage}
      />

      {/* Candidate Learning History Modal */}
      <LearningCandidateDetailModal
        isOpen={Boolean(selectedRecord)}
        onClose={() => setSelectedRecord(null)}
        record={selectedRecord}
      />
    </div>
  );
};
