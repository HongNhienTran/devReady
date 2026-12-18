import { apiClient } from '@/config/axiosClient';

export type FlashcardId = string;

export interface FlashcardSetApiResponse {
  id: FlashcardId;
  title: string;
  topic?: string;
  level?: string;
  targetPosition?: string;
  totalCards: number;
  masteredCards: number;
  difficultCards: number;
  status?: 'NEW' | 'IN_PROGRESS' | 'COMPLETED';
  lastStudiedAt?: string | null;
  attemptId?: number | null;
  attemptStatus?: string | null;
  lastFlashcard?: FlashcardId | null;
  viewedFlashcardIds?: FlashcardId[];
}

export interface FlashcardFilterOptionsResponse {
  technologies: string[];
  positions: string[];
}

export interface FlashcardSetsPageResponse {
  content: FlashcardSetApiResponse[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface FlashcardItemApiResponse {
  id: FlashcardId;
  term: string;
  definition: string;
  difficult: boolean;
  sortOrder?: number | null;
}

export interface FlashcardStudySessionResponse extends FlashcardSetApiResponse {
  cards: FlashcardItemApiResponse[];
}

export interface FlashcardStudySummaryResponse {
  attemptId: number;
  totalStudied: number;
  masteredCount: number;
  difficultCount: number;
  streakCount: number;
  isStreakUpdated: boolean;
}

export interface FlashcardChallengeItemResponse {
  id: number;
  flashcardId: FlashcardId;
  term: string;
  definition: string;
  isDifficult: boolean;
  sortOrder?: number | null;
}

export interface FlashcardChallengeResponse {
  id: FlashcardId;
  title: string;
  description?: string | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';
  challengeDate: string;
  generatedAt: string;
  startedAt?: string | null;
  completedAt?: string | null;
  attemptId?: number | null;
  itemCount: number;
  items: FlashcardChallengeItemResponse[];
}

export const flashcardService = {
  getOrCreateTodayChallenge: async (): Promise<FlashcardChallengeResponse> => {
    const res: any = await apiClient.post('/flashcards/challenges/today');
    return res?.data ?? res;
  },

  startChallenge: async (challengeId: FlashcardId): Promise<FlashcardChallengeResponse> => {
    const res: any = await apiClient.post(`/flashcards/challenges/${challengeId}/start`);
    return res?.data ?? res;
  },

  reviewChallengeItem: async (itemId: number, isDifficult: boolean): Promise<FlashcardChallengeResponse> => {
    const res: any = await apiClient.patch(`/flashcards/attempt-items/${itemId}`, { isDifficult });
    return res?.data ?? res;
  },

  completeChallenge: async (challengeId: FlashcardId): Promise<FlashcardChallengeResponse> => {
    const res: any = await apiClient.post(`/flashcards/challenges/${challengeId}/complete`);
    return res?.data ?? res;
  },

  getFilterOptions: async (): Promise<FlashcardFilterOptionsResponse> => {
    const res: any = await apiClient.get('/flashcards/filter-options');
    const payload = res?.data ?? res;

    return {
      technologies: Array.isArray(payload?.technologies) ? payload.technologies : [],
      positions: Array.isArray(payload?.positions) ? payload.positions : [],
    };
  },

  getFlashcardSets: async (
    page = 0,
    size = 9,
    filters?: {
      technologies?: string[];
      positions?: string[];
      level?: string;
      search?: string;
      sort?: string;
    },
  ): Promise<FlashcardSetsPageResponse> => {
    const params: Record<string, string | number | string[] | undefined> = {
      page,
      size,
    };

    if (filters?.technologies && filters.technologies.length > 0) {
      params.technology = filters.technologies;
    }

    if (filters?.positions && filters.positions.length > 0) {
      params.position = filters.positions;
    }

    if (filters?.level) {
      params.level = filters.level;
    }

    if (filters?.search?.trim()) {
      params.search = filters.search.trim();
    }

    if (filters?.sort) {
      params.sort = filters.sort;
    }

    const res: any = await apiClient.get('/flashcards/sets', { params });

    const payload = res?.data ?? res;
    const content = payload?.content ?? payload?.items ?? [];

    return {
      content: Array.isArray(content) ? content : [],
      totalElements: Number(payload?.totalElements ?? 0),
      totalPages: Number(payload?.totalPages ?? 0),
      number: Number(payload?.number ?? page),
      size: Number(payload?.size ?? size),
      first: Boolean(payload?.first ?? page === 0),
      last: Boolean(payload?.last ?? true),
    };
  },

  getFlashcardSetDetail: async (setId: FlashcardId): Promise<FlashcardStudySessionResponse> => {
    const res: any = await apiClient.get(`/flashcards/sets/${setId}`);
    const payload = res?.data ?? res;
    return payload ?? { id: setId, title: 'Bộ flashcard', totalCards: 0, masteredCards: 0, difficultCards: 0, cards: [] };
  },

  startStudySession: async (setId: FlashcardId): Promise<FlashcardStudySessionResponse> => {
    const res: any = await apiClient.post('/flashcards/study/start', {
      flashcardSetId: setId,
    });

    const payload = res?.data ?? res;
    return payload ?? { id: setId, title: 'Bộ flashcard', totalCards: 0, masteredCards: 0, difficultCards: 0, cards: [] };
  },

  rateCard: async (attemptId: number, flashcardId: FlashcardId, isDifficult: boolean): Promise<FlashcardStudySessionResponse> => {
    const res: any = await apiClient.post('/flashcards/study/rate-card', {
      attemptId,
      flashcardId,
      isDifficult,
    });

    const payload = res?.data ?? res;
    return payload ?? { id: '', title: 'Bộ flashcard', totalCards: 0, masteredCards: 0, difficultCards: 0, cards: [] };
  },

  saveStudyProgress: async (attemptId: number, flashcardId: FlashcardId): Promise<void> => {
    await apiClient.post('/flashcards/study/progress', {
      attemptId,
      flashcardId,
    });
  },

  finishStudySession: async (attemptId: number, viewedFlashcardIds: FlashcardId[] = []): Promise<FlashcardStudySummaryResponse> => {
    const res: any = await apiClient.post('/flashcards/study/finish', {
      attemptId,
      viewedFlashcardIds,
    });

    const payload = res?.data ?? res;
    return payload ?? {
      attemptId,
      totalStudied: 0,
      masteredCount: 0,
      difficultCount: 0,
      streakCount: 0,
      isStreakUpdated: false,
    };
  },
};
