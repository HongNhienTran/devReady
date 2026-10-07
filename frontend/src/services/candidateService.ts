import { apiClient } from '@/config/axiosClient';
import { ApiResponse, Position } from '@/types';

export interface MatchScoreBreakdown {
  overallScore: number;
  cvScore?: number | null;
  interviewScore?: number | null;
  quizScore?: number | null;
  flashcardMastery?: number | null;
  learningScore?: number | null;
  realityGap?: number | null;
  penalty?: number | null;
  formulaDescription: string;
  hasCv: boolean;
  hasInterview: boolean;
  hasLearning: boolean;
  ratingLabel: string;
  evaluationSummary: string;
}

export interface CandidateProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  positionGoal?: Position;
  matchScore?: number | null;
  matchScoreBreakdown?: MatchScoreBreakdown | null;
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
};
