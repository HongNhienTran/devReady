import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { TargetGoalBanner } from '@/components/shared/TargetGoalBanner';
import { CandidateOverviewSection } from '@/components/dashboard/CandidateOverviewSection';
import { ModeSelectorSection } from '@/components/shared/ModeSelectorSection';
import { candidateService, CandidateProfile } from '@/services/candidateService';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [profile, setProfile] = useState<CandidateProfile | null>(() => {
    const updatedGoal = (location.state as any)?.updatedGoal;
    if (updatedGoal) {
      return {
        id: '',
        email: '',
        fullName: '',
        positionGoal: updatedGoal,
      };
    }
    return null;
  });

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
        matchScore={profile?.matchScore}
        matchScoreBreakdown={profile?.matchScoreBreakdown}
        onGoalChange={() => navigate('/onboarding', { state: { from: '/dashboard' } })}
      />

      {/* 2. Candidate Overview (Thống kê Streak, Phỏng vấn, Flashcard, Quiz & Lịch sử) */}
      <CandidateOverviewSection profile={profile} />

      {/* 3. Mode Selector Section: Chọn 2 chế độ Phỏng vấn chuyên sâu & Rèn luyện kỹ năng */}
      <ModeSelectorSection />
    </div>
  );
};
