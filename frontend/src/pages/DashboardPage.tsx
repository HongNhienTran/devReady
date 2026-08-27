import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { TargetGoalBanner } from '@/components/shared/TargetGoalBanner';
import { CandidateOverviewSection } from '@/components/dashboard/CandidateOverviewSection';
import { ModeSelectorSection } from '@/components/shared/ModeSelectorSection';
import { candidateService, CandidateProfile } from '@/services/candidateService';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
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
    <div className="space-y-12 pb-16 max-w-6xl mx-auto px-4">
      {/* 1. Target Goal Hero Banner */}
      <TargetGoalBanner
        positionGoal={profile?.positionGoal}
        careerGoal={profile?.careerGoal}
        matchScore={profile?.positionGoal ? 85 : undefined}
        onGoalChange={() => navigate('/onboarding')}
      />

      {/* 2. Candidate Overview (Thống kê Streak, Phỏng vấn, Flashcard, Quiz & Lịch sử) */}
      <CandidateOverviewSection profile={profile} />

      {/* 3. Mode Selector Section: Chọn 2 chế độ Phỏng vấn chuyên sâu & Rèn luyện kỹ năng */}
      <ModeSelectorSection />
    </div>
  );
};

