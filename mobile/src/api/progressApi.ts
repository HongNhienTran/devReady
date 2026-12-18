import { apiClient } from './client';
import { API_CONFIG } from '../config/apiConfig';
import { LearningProgress } from '../types';

export interface DailyTaskItem {
  id: string;
  title: string;
  description: string;
  actionPath: string;
  actionLabel: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW' | string;
}

export interface CandidateReadinessOverview {
  overallReadinessScore: number;
  topMissingSkills: string[];
  dailyTasks: DailyTaskItem[];
}

export const progressApi = {
  getLearningProgress: async (candidateId: string): Promise<LearningProgress> => {
    const res = await apiClient.get(API_CONFIG.endpoints.learningProgress.get(candidateId));
    return res.data?.data || res.data;
  },

  getReadinessOverview: async (): Promise<CandidateReadinessOverview> => {
    const res = await apiClient.get('/candidates/me/readiness');
    return res.data?.data || res.data;
  },

  createLearningProgress: async (candidateId: string): Promise<LearningProgress> => {
    const res = await apiClient.post(API_CONFIG.endpoints.learningProgress.create(candidateId));
    return res.data?.data || res.data;
  },

  updateLearningProgress: async (
    candidateId: string,
    data: {
      dailyGoalCards?: number;
      todayStudiedCards?: number;
      streakCount?: number;
      totalCardsStudied?: number;
    }
  ): Promise<LearningProgress> => {
    const res = await apiClient.put(API_CONFIG.endpoints.learningProgress.update(candidateId), data);
    return res.data?.data || res.data;
  },
};
