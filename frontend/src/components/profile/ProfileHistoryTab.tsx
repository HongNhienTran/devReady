import React from 'react';
import { InterviewSession } from '@/types';
import { CandidateOverviewSection } from '@/components/dashboard/CandidateOverviewSection';
import { DashboardReadinessCard } from '@/components/dashboard/DashboardReadinessCard';

interface ProfileHistoryTabProps {
  interviewHistory: InterviewSession[];
  cvAnalysisHistory: any[];
  savedCvsCount: number;
  isLoadingHistory: boolean;
}

export const ProfileHistoryTab: React.FC<ProfileHistoryTabProps> = () => {
  return (
    <div className="space-y-6">
      {/* 1. Dashboard thống kê & biểu đồ tiến độ giống trang Home ứng viên */}
      <CandidateOverviewSection />

      {/* 2. Mức độ sẵn sàng ứng tuyển & lộ trình hôm nay */}
      <DashboardReadinessCard />
    </div>
  );
};
