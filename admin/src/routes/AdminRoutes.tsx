import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminProtectedRoute } from './AdminProtectedRoute';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { AdminLoginPage } from '@/pages/AdminLoginPage';
import { AdminDashboardPage } from '@/pages/AdminDashboardPage';
import { CandidatesPage } from '@/pages/CandidatesPage';
import { CandidateDetailPage } from '@/pages/CandidateDetailPage';
import { CvEvaluationsPage } from '@/pages/CvEvaluationsPage';
import { InterviewsPage } from '@/pages/InterviewsPage';
import { InterviewDetailPage } from '@/pages/InterviewDetailPage';
import { FlashcardsManagePage } from '@/pages/FlashcardsManagePage';
import { FlashcardSetDetailPage } from '@/pages/FlashcardSetDetailPage';
import { FlashcardCardDetailPage } from '@/pages/FlashcardCardDetailPage';
import { QuizzesManagePage } from '@/pages/QuizzesManagePage';
import { QuizSetDetailPage } from '@/pages/QuizSetDetailPage';
import { QuizQuestionDetailPage } from '@/pages/QuizQuestionDetailPage';

import { LearningActivitiesPage } from '@/pages/LearningActivitiesPage';
import { LearningCandidateDetailPage } from '@/pages/LearningCandidateDetailPage';
import { CvEvaluationDetailPage } from '@/pages/CvEvaluationDetailPage';
import { SampleJdDetailPage } from '@/pages/SampleJdDetailPage';
import { RagKnowledgeHubPage } from '@/pages/RagKnowledgeHubPage';
import { InterviewQuestionCreatePage } from '@/pages/InterviewQuestionCreatePage';

export const AdminRoutes: React.FC = () => {
  return (
    <Routes>
      {/* Public Admin Login Route */}
      <Route path="/login" element={<AdminLoginPage />} />

      {/* Protected Admin Routes */}
      <Route element={<AdminProtectedRoute />}>
        <Route element={<AdminLayout />}>
          <Route path="/dashboard" element={<AdminDashboardPage />} />
          <Route path="/candidates" element={<CandidatesPage />} />
          <Route path="/candidates/:id" element={<CandidateDetailPage />} />
          <Route path="/cv-evaluations" element={<CvEvaluationsPage />} />
          <Route path="/cv-evaluations/list" element={<CvEvaluationsPage />} />
          <Route path="/cv-evaluations/:id" element={<CvEvaluationDetailPage />} />
          <Route path="/interviews" element={<InterviewsPage />} />
          <Route path="/interviews/list" element={<InterviewsPage />} />
          <Route path="/interviews/:id" element={<InterviewDetailPage />} />
          <Route path="/learning-monitor" element={<LearningActivitiesPage />} />
          <Route path="/learning-monitor/list" element={<LearningActivitiesPage />} />
          <Route path="/learning-monitor/:id" element={<LearningCandidateDetailPage />} />
          <Route path="/knowledge" element={<RagKnowledgeHubPage />} />
          <Route path="/knowledge/jds/new" element={<SampleJdDetailPage />} />
          <Route path="/knowledge/jds/:id" element={<SampleJdDetailPage />} />
          <Route path="/knowledge/questions/new" element={<InterviewQuestionCreatePage />} />
          <Route path="/knowledge/questions/:id" element={<InterviewQuestionCreatePage />} />
          <Route path="/rag-knowledge-hub" element={<Navigate to="/knowledge" replace />} />
          <Route path="/admin/knowledge" element={<Navigate to="/knowledge" replace />} />
          <Route path="/flashcards" element={<FlashcardsManagePage />} />
          <Route path="/flashcards/sets/new" element={<FlashcardSetDetailPage />} />
          <Route path="/flashcards/sets/:id" element={<FlashcardSetDetailPage />} />
          <Route path="/flashcards/cards/new" element={<FlashcardCardDetailPage />} />
          <Route path="/flashcards/cards/:id" element={<FlashcardCardDetailPage />} />
          <Route path="/quizzes" element={<QuizzesManagePage />} />
          <Route path="/quizzes/sets/new" element={<QuizSetDetailPage />} />
          <Route path="/quizzes/sets/:id" element={<QuizSetDetailPage />} />
          <Route path="/quizzes/questions/new" element={<QuizQuestionDetailPage />} />
          <Route path="/quizzes/questions/:id" element={<QuizQuestionDetailPage />} />

          
          {/* Default redirect to /dashboard */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Route>
      </Route>

      {/* Catch all unmapped routes */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
