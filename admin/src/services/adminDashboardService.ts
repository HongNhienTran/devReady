import { apiClient } from '@/config/axiosClient';
import { ApiResponse, DashboardStats } from '@/types';

export const adminDashboardService = {
  async getDashboardStats(): Promise<ApiResponse<DashboardStats>> {
    return apiClient.get('/admin/dashboard/stats');
  },

  async cleanupZombieSessions(): Promise<ApiResponse<{ cleanedCount: number; message: string }>> {
    return apiClient.post('/admin/dashboard/zombie-sessions/cleanup');
  }
};
