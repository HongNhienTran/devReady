import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from '@/components/layout/MainLayout';
import { ProtectedRoute } from '@/components/shared/ProtectedRoute';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { RegisterPage } from '@/pages/RegisterPage';
import { VerifyEmailPage } from '@/pages/VerifyEmailPage';
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '@/pages/ResetPasswordPage';
import { OnboardingPage } from '@/pages/OnboardingPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { DashboardPage } from '@/pages/DashboardPage';
import { InterviewPage } from '@/pages/InterviewPage';
import { InterviewRoomPage } from '@/pages/InterviewRoomPage';
import { InterviewReportPage } from '@/pages/InterviewReportPage';
import { ResumePage } from '@/pages/ResumePage';
import { ResumeReportPage } from '@/pages/ResumeReportPage';
import { ResumeEditorPage } from '@/pages/ResumeEditorPage';
import { RoadmapPage } from '@/pages/RoadmapPage';
import { RoadmapReportPage } from '@/pages/RoadmapReportPage';
import { FlashcardsPage } from '@/pages/FlashcardsPage';
import { FlashcardDetailPage } from '@/pages/FlashcardDetailPage';
import { FlashcardStudyPage } from '@/pages/FlashcardStudyPage';
import { QuizzesPage } from '@/pages/QuizzesPage';
import { QuizTakePage } from '@/pages/QuizTakePage';
import { QuizDetailPage } from '@/pages/QuizDetailPage';
import { QuizResultPage } from '@/pages/QuizResultPage';
import { ContactPage } from '@/pages/ContactPage';
import { PrivacyPolicyPage } from '@/pages/PrivacyPolicyPage';
import { TermsOfServicePage } from '@/pages/TermsOfServicePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { useAuthStore } from '@/store/authStore';

import { ErrorBoundary } from '@/components/shared/ErrorBoundary';

export const App: React.FC = () => {
  const { fetchCurrentUser, isAuthenticated } = useAuthStore();

  useEffect(() => {
    document.documentElement.classList.remove('dark');
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCurrentUser();
    }
  }, [isAuthenticated, fetchCurrentUser]);

  return (
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
          {/* Public Routes */}
          <Route index element={<HomePage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="verify-email" element={<VerifyEmailPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
          <Route path="reset-password" element={<ResetPasswordPage />} />
          <Route path="contact" element={<ContactPage />} />
          <Route path="about" element={<ContactPage />} />
          <Route path="privacy" element={<PrivacyPolicyPage />} />
          <Route path="terms" element={<TermsOfServicePage />} />

          {/* Protected Routes (Yêu cầu đăng nhập) */}
          <Route element={<ProtectedRoute />}>
            <Route path="onboarding" element={<OnboardingPage />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="dashboard" element={<DashboardPage />} />
            
            {/* Interview Module */}
            <Route path="interview" element={<InterviewPage />} />
            <Route path="interview/room/:id" element={<InterviewRoomPage />} />
            <Route path="interview/report/:id" element={<InterviewReportPage />} />
            
            {/* Resume & ATS Analysis Module */}
            <Route path="resume" element={<ResumePage />} />
            <Route path="resume/report/:id" element={<ResumeReportPage />} />
            <Route path="resume/editor/:id" element={<ResumeEditorPage />} />

            {/* Stateless AI Roadmap Tool */}
            <Route path="roadmap" element={<RoadmapPage />} />
            <Route path="roadmap/report" element={<RoadmapReportPage />} />
            {/* Learning & Practice Modules */}
            <Route path="learning" element={<FlashcardsPage />} />
            <Route path="flashcards" element={<FlashcardsPage />} />
            <Route path="flashcards/:id" element={<FlashcardDetailPage />} />
            <Route path="flashcards/:id/study" element={<FlashcardStudyPage />} />
            <Route path="quizzes" element={<QuizzesPage />} />
            <Route path="quizzes/:id" element={<QuizDetailPage />} />
            <Route path="quizzes/:id/take" element={<QuizTakePage />} />
            <Route path="quizzes/attempts/:attemptId/result" element={<QuizResultPage />} />
            <Route path="admin" element={<DashboardPage />} />
            <Route path="admin/questions" element={<DashboardPage />} />
          </Route>

          {/* 404 Route */}
          <Route path="404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </ErrorBoundary>
  );
};

export default App;
