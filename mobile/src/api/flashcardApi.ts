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
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.startStudy, {
      flashcardSetId: setId,
    });
    const sessionData = res.data?.data || res.data;

    // Fallback: nếu session chưa có cards, lấy danh sách cards từ chi tiết bộ thẻ
    if (!sessionData?.cards || sessionData.cards.length === 0) {
      try {
        const detail = await flashcardApi.getFlashcardSetDetail(setId);
        if (detail?.cards && detail.cards.length > 0) {
          sessionData.cards = detail.cards;
        }
      } catch (err) {
        console.log('Fallback getFlashcardSetDetail error:', err);
      }
    }

    return sessionData;
  },

  rateCard: async (
    attemptId: number,
    flashcardId: FlashcardId,
    ratingOrIsDifficult: 'EASY' | 'DIFFICULT' | 'MASTERED' | boolean
  ) => {
    const isDifficult =
      typeof ratingOrIsDifficult === 'boolean'
        ? ratingOrIsDifficult
        : ratingOrIsDifficult === 'DIFFICULT';

    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.rateCard, {
      attemptId,
      flashcardId,
      isDifficult,
    });
    return res.data?.data || res.data;
  },

  saveStudyProgress: async (attemptId: number, flashcardId: FlashcardId) => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.saveProgress, {
      attemptId,
      flashcardId,
    });
    return res.data?.data || res.data;
  },

  finishStudySession: async (
    attemptId: number,
    viewedFlashcardIds: (string | number)[] = []
  ): Promise<StudySessionSummary> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.finishStudy, {
      attemptId,
      viewedFlashcardIds,
    });
    return res.data?.data || res.data;
  },

  getTodayChallenge: async (): Promise<FlashcardChallenge> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.todayChallenge);
    const data = res.data?.data || res.data;
    if (data) {
      const items = data.items || [];
      data.totalCards = items.length || data.itemCount || 0;
      data.reviewedCards = data.status === 'COMPLETED' ? data.totalCards : 0;
      data.correctCards = items.filter((it: any) => it.isDifficult === false).length;
    }
    return data;
  },

  startChallenge: async (challengeId: FlashcardId): Promise<FlashcardChallenge> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.startChallenge(challengeId));
    const data = res.data?.data || res.data;
    if (data) {
      const items = data.items || [];
      data.totalCards = items.length || data.itemCount || 0;
      data.reviewedCards = data.status === 'COMPLETED' ? data.totalCards : 0;
      data.correctCards = items.filter((it: any) => it.isDifficult === false).length;
    }
    return data;
  },

  reviewChallengeItem: async (itemId: number, isDifficult: boolean): Promise<FlashcardChallenge> => {
    const res = await apiClient.patch(API_CONFIG.endpoints.flashcards.reviewChallengeItem(itemId), {
      isDifficult,
    });
    const data = res.data?.data || res.data;
    if (data) {
      const items = data.items || [];
      data.totalCards = items.length || data.itemCount || 0;
      data.reviewedCards = data.status === 'COMPLETED' ? data.totalCards : 0;
      data.correctCards = items.filter((it: any) => it.isDifficult === false).length;
    }
    return data;
  },

  completeChallenge: async (challengeId: FlashcardId): Promise<FlashcardChallenge> => {
    const res = await apiClient.post(API_CONFIG.endpoints.flashcards.completeChallenge(challengeId));
    const data = res.data?.data || res.data;
    if (data) {
      const items = data.items || [];
      data.totalCards = items.length || data.itemCount || 0;
      data.reviewedCards = data.totalCards;
      data.correctCards = items.filter((it: any) => it.isDifficult === false).length;
    }
    return data;
  },
};
