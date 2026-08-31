import { apiClient } from '@/config/axiosClient';

export interface FlashcardSetApiResponse {
  id: string;
  title: string;
  topic?: string;
  targetPosition?: string;
  totalCards: number;
  masteredCards: number;
  difficultCards: number;
  status?: 'NEW' | 'IN_PROGRESS' | 'COMPLETED';
  lastStudiedAt?: string | null;
  attemptId?: string | null;
  attemptStatus?: string | null;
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
  id: string;
  term: string;
  definition: string;
  difficult: boolean;
  sortOrder?: number | null;
}

export interface FlashcardStudySessionResponse extends FlashcardSetApiResponse {
  cards: FlashcardItemApiResponse[];
}

export const flashcardService = {
  getFlashcardSets: async (page = 0, size = 9): Promise<FlashcardSetApiResponse[]> => {
    const res: any = await apiClient.get('/flashcards/sets', {
      params: {
        page,
        size,
      },
    });

    const payload = res?.data ?? res;
    const content = payload?.content ?? payload?.items ?? [];

    return Array.isArray(content) ? content : [];
  },

  startStudySession: async (setId: string): Promise<FlashcardStudySessionResponse> => {
    const res: any = await apiClient.post('/flashcards/study/start', {
      flashcardSetId: setId,
    });

    const payload = res?.data ?? res;
    return payload ?? { id: setId, title: 'Bộ flashcard', totalCards: 0, masteredCards: 0, difficultCards: 0, cards: [] };
  },
};
