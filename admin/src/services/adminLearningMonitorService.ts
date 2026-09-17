import { apiClient } from '@/config/axiosClient';
import { ApiResponse, PageResponse } from '@/types';
import { CandidateLearningRecord } from '@/components/learning-monitor/LearningMonitorTable';

export interface LearningMonitorStats {
  activeStreakCandidates: number;
  totalFlashcardsReviewed: number;
  quizzesCompleted: number;
  averageQuizScore: number;
  retentionRate: number;
}

export interface LearnerDetailData {
  id: string;
  fullName: string;
  email: string;
  avatar?: string;
  targetPosition: string;
  streak: number;
  activeDaysInLast28Days: number;
  activityHeatmap: number[];
  studiedSets: {
    title: string;
    topic: string;
    cardsLearned: number;
    totalCards: number;
    mastery: string;
  }[];
  recentQuizzes: {
    name: string;
    score: number;
    date: string;
    level: string;
  }[];
}

export const adminLearningMonitorService = {
  async getMonitorStats(): Promise<ApiResponse<LearningMonitorStats>> {
    return apiClient.get('/admin/learning-monitor/stats');
  },

  async getLearners(params?: {
    search?: string;
    streakFilter?: string;
    positionFilter?: string;
    page?: number;
    size?: number;
  }): Promise<ApiResponse<PageResponse<CandidateLearningRecord>>> {
    return apiClient.get('/admin/learning-monitor/learners', { params });
  },

  async getLearnerDetail(candidateId: string): Promise<ApiResponse<LearnerDetailData>> {
    return apiClient.get(`/admin/learning-monitor/learners/${candidateId}`);
  },
};
