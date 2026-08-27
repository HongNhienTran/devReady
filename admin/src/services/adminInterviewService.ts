import { apiClient } from '@/config/axiosClient';
import { ApiResponse, PageResponse, AdminInterviewSession } from '@/types';

export const adminInterviewService = {
  async getInterviewSessions(params?: {
    page?: number;
    size?: number;
    search?: string;
    status?: string;
    position?: string;
  }): Promise<ApiResponse<PageResponse<AdminInterviewSession>>> {
    return apiClient.get('/admin/interviews', { params });
  },

  async getSessionDetail(id: string): Promise<ApiResponse<AdminInterviewSession & { questions: any[]; evaluation: any }>> {
    return apiClient.get(`/admin/interviews/${id}`);
  },

  async deleteSession(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/interviews/${id}`);
  }
};
