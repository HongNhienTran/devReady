import { apiClient } from '@/config/axiosClient';
import { ApiResponse, PageResponse, CandidateItem, CandidateDetailItem } from '@/types';

export const adminCandidateService = {
  async getCandidates(params?: {
    page?: number;
    size?: number;
    search?: string;
    status?: string;
    career?: string;
  }): Promise<ApiResponse<PageResponse<CandidateItem>>> {
    return apiClient.get('/admin/candidates', { params });
  },

  async getCandidateDetail(id: string): Promise<ApiResponse<CandidateDetailItem>> {
    return apiClient.get(`/admin/candidates/${id}`);
  },

  async updateCandidateStatus(id: string, status: 'ACTIVE' | 'LOCKED'): Promise<ApiResponse<CandidateItem>> {
    return apiClient.patch(`/admin/candidates/${id}/status`, { status });
  },

  async deleteCandidate(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/candidates/${id}`);
  },

  async sendReengageEmail(payload: {
    candidateIds?: string[];
    subject: string;
    message: string;
  }): Promise<ApiResponse<void>> {
    return apiClient.post('/admin/candidates/send-reengage-email', payload);
  }
};
