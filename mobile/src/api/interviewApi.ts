import { apiClient } from './client';

export interface MobileInterviewSession {
  id: string;
  position?: string;
  level?: string;
  topic?: string;
  mode?: string;
  status?: string;
  overallScore?: number;
  totalQuestions?: number;
  startedAt?: string;
  createdAt?: string;
}

export const interviewApi = {
  /**
   * Lấy lịch sử các phiên phỏng vấn thực tế của ứng viên
   */
  getHistory: async (): Promise<MobileInterviewSession[]> => {
    try {
      const res = await apiClient.get('/interviews/history');
      return res.data?.data || res.data || [];
    } catch (error) {
      console.warn('>>> [interviewApi] getHistory error:', error);
      return [];
    }
  },
};

