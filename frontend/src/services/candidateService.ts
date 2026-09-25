import { apiClient } from '@/config/axiosClient';
import { ApiResponse, Career, Position } from '@/types';

export interface CandidateProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  careerGoal?: Career;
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
  careerGoal?: Career;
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
