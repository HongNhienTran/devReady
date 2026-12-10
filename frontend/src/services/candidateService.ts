import { apiClient } from '@/config/axiosClient';
import { ApiResponse, Position } from '@/types';

export interface CandidateProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  positionGoal?: Position;
  address?: string;
  bio?: string;
  education?: string;
  experience?: string;
}

export interface UpdateProfilePayload {
  fullName?: string;
  phone?: string;
  avatar?: string;
  address?: string;
  bio?: string;
  education?: string;
  experience?: string;
}

export interface SetCareerGoalPayload {
  positionGoal: Position;
}

export interface DailyTaskItem {
  id: string;
  title: string;
  description: string;
  actionPath: string;
  actionLabel: string;
  priority: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface CandidateReadinessOverview {
  selectedPosition?: string | null;
  defaultPositionGoal?: string | null;
  overallReadinessScore: number;
  forecastScore?: number | null;
  trendSlope?: number | null;
  volatility?: number | null;
  sessionCount?: number | null;
  trendLabel?: string | null;
  trendConclusion?: string | null;
  cvScore?: number | null;
  interviewScore?: number | null;
  quizScore?: number | null;
  flashcardMastery?: number | null;
  inProgressSessionId?: string | null;
  inProgressPosition?: string | null;
  topMissingSkills: string[];
  dailyTasks: DailyTaskItem[];
}

export const candidateService = {
  async getProfile(): Promise<ApiResponse<CandidateProfile>> {
    return apiClient.get('/candidates/profile');
  },

  async updateProfile(data: UpdateProfilePayload): Promise<ApiResponse<CandidateProfile>> {
    return apiClient.put('/candidates/profile', data);
  },

  async setCareerGoals(data: SetCareerGoalPayload): Promise<ApiResponse<CandidateProfile>> {
    return apiClient.put('/candidates/career-goals', data);
  },

  async getReadinessOverview(position?: Position | string): Promise<ApiResponse<CandidateReadinessOverview>> {
    return apiClient.get('/candidates/me/readiness', {
      params: position ? { position } : undefined,
    });
  },
};
