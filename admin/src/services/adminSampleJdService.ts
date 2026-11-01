import { apiClient } from '@/config/axiosClient';
import { ApiResponse, AdminSampleJd, AdminSampleJdRequest } from '@/types';

export const adminSampleJdService = {
  async getAll(params?: {
    search?: string;
    position?: string;
    level?: string;
    isActive?: boolean;
  }): Promise<ApiResponse<AdminSampleJd[]>> {
    return apiClient.get('/admin/sample-jds', { params });
  },

  async create(payload: AdminSampleJdRequest): Promise<ApiResponse<AdminSampleJd>> {
    return apiClient.post('/admin/sample-jds', payload);
  },

  async update(id: string, payload: AdminSampleJdRequest): Promise<ApiResponse<AdminSampleJd>> {
    return apiClient.put(`/admin/sample-jds/${id}`, payload);
  },

  async toggleActive(id: string): Promise<ApiResponse<AdminSampleJd>> {
    return apiClient.patch(`/admin/sample-jds/${id}/toggle-active`);
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/sample-jds/${id}`);
  },
};

