import React, { useEffect, useState } from 'react';
import { TargetGoalBanner } from '@/components/shared/TargetGoalBanner';
import { CandidateOverviewSection } from '@/components/dashboard/CandidateOverviewSection';
import { ModeSelectorSection } from '@/components/shared/ModeSelectorSection';
import { candidateService, CandidateProfile } from '@/services/candidateService';

export const DashboardPage: React.FC = () => {
  const [profile, setProfile] = useState<CandidateProfile | null>(null);

  useEffect(() => {
    candidateService.getProfile()
      .then((res) => {
        if (res.success && res.data) {
          setProfile(res.data);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-12 pb-16 w-full max-w-7xl 2xl:max-w-[1536px] mx-auto px-2 sm:px-4">
      {/* 1. Hero Banner: Giới thiệu & Luyện tập phỏng vấn */}
      <TargetGoalBanner />

      {/* 2. Candidate Overview (Thống kê Streak, Phỏng vấn, Flashcard, Quiz & Lịch sử kèm đo lường tiến độ theo vị trí) */}
      <CandidateOverviewSection profile={profile} />

      {/* 3. Mode Selector Section: Chọn 2 chế độ Phỏng vấn chuyên sâu & Rèn luyện kỹ năng */}
      <ModeSelectorSection />
    </div>
  );
};

