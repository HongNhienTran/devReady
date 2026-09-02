import { apiClient } from '@/config/axiosClient';

export interface LearningProgress {
  candidateId: string;
  streak: number;
  totalFlashcards: number;
  totalQuizzes: number;
  totalInterviews: number;
  updatedAt: string;
}

export const learningProgressService = {
  async get(candidateId: string): Promise<LearningProgress> {
    const res: any = await apiClient.get(`/learning/progress/${candidateId}`);
    const payload = res?.data ?? res;

    return {
      candidateId: payload?.candidateId ?? candidateId,
      streak: Number(payload?.streak ?? 0),
      totalFlashcards: Number(payload?.totalFlashcards ?? 0),
      totalQuizzes: Number(payload?.totalQuizzes ?? 0),
      totalInterviews: Number(payload?.totalInterviews ?? 0),
      updatedAt: payload?.updatedAt ?? '',
    };
  },
};