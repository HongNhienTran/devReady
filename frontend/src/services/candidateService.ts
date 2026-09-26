import { apiClient } from '@/config/axiosClient';
import { ApiResponse, Position } from '@/types';

export interface CandidateProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  positionGoal?: Position;
  matchScore?: number | null;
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
