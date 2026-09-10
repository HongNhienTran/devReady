import { apiClient } from './client';
import { API_CONFIG } from '../config/apiConfig';
import {
  FlashcardSet,
  FlashcardFilterOptions,
  FlashcardStudySession,
  StudySessionSummary,
  FlashcardChallenge,
  FlashcardId,
} from '../types';

export const flashcardApi = {
  getFlashcardSets: async (params?: {
    technology?: string[];
    level?: string;
    position?: string[];
    status?: string;
    page?: number;
    size?: number;
  }): Promise<{ content: FlashcardSet[]; totalElements: number; totalPages: number }> => {
    const res = await apiClient.get(API_CONFIG.endpoints.flashcards.sets, { params });
    return res.data?.data || res.data;
  },

  getFilterOptions: async (): Promise<FlashcardFilterOptions> => {
    const res = await apiClient.get(API_CONFIG.endpoints.flashcards.filterOptions);
    return res.data?.data || res.data;
  },

  getFlashcardSetDetail: async (id: FlashcardId): Promise<FlashcardSet> => {
    const res = await apiClient.get(API_CONFIG.endpoints.flashcards.setDetail(id));
    return res.data?.data || res.data;
  },

  startStudySession: async (setId: FlashcardId): Promise<FlashcardStudySession> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.startStudy, { setId });
    return res.data?.data || res.data;
  },

  rateCard: async (attemptId: number, flashcardId: FlashcardId, rating: 'EASY' | 'DIFFICULT' | 'MASTERED') => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.rateCard, {
      attemptId,
      flashcardId,
      rating,
    });
    return res.data?.data || res.data;
  },

  saveStudyProgress: async (attemptId: number, lastFlashcardId: FlashcardId) => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.saveProgress, {
      attemptId,
      lastFlashcardId,
    });
    return res.data?.data || res.data;
  },

  finishStudySession: async (attemptId: number): Promise<StudySessionSummary> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.finishStudy, { attemptId });
    return res.data?.data || res.data;
  },

  getTodayChallenge: async (): Promise<FlashcardChallenge> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.todayChallenge);
    return res.data?.data || res.data;
  },

  startChallenge: async (challengeId: FlashcardId): Promise<FlashcardChallenge> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.startChallenge(challengeId));
    return res.data?.data || res.data;
  },

  reviewChallengeItem: async (itemId: number, isDifficult: boolean): Promise<FlashcardChallenge> => {
    const res = await apiClient.patch(API_CONFIG.endpoints.flashcards.reviewChallengeItem(itemId), {
      isDifficult,
    });
    return res.data?.data || res.data;
  },

  completeChallenge: async (challengeId: FlashcardId): Promise<FlashcardChallenge> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.completeChallenge(challengeId));
    return res.data?.data || res.data;
  },
};
