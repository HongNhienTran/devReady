import { apiClient } from '@/config/axiosClient';
import { ApiResponse, PageResponse, AdminCvEvaluationItem, AdminCvEvaluationDetail } from '@/types';

export const adminCvService = {
  async getCvEvaluations(params?: {
    page?: number;
    size?: number;
    search?: string;
    position?: string;
    level?: string;
  }): Promise<ApiResponse<PageResponse<AdminCvEvaluationItem>>> {
    return apiClient.get('/admin/cv-evaluations', { params });
  },

  async getCvEvaluationDetail(id: string): Promise<ApiResponse<AdminCvEvaluationDetail>> {
    return apiClient.get(`/admin/cv-evaluations/${id}`);
  },

  async deleteCvEvaluation(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/cv-evaluations/${id}`);
  }
};
