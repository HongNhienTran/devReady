import { apiClient } from '@/config/axiosClient';
import {
  ApiResponse,
  PageResponse,
  FlashcardItem,
  FlashcardSetItem,
  FlashcardCardItem,
  QuizQuestionItem,
} from '@/types';

export const adminLearningService = {
  // Flashcard Sets (Quản lý theo Bộ thẻ - Tối thiểu 5 thẻ)
  async getFlashcardSets(params?: {
    page?: number;
    size?: number;
    search?: string;
    topic?: string;
    position?: string;
  }): Promise<ApiResponse<PageResponse<FlashcardSetItem>>> {
    return apiClient.get('/admin/learning/flashcard-sets', { params });
  },

  async getFlashcardSetDetail(id: string): Promise<ApiResponse<FlashcardSetItem>> {
    return apiClient.get(`/admin/learning/flashcard-sets/${id}`);
  },

  async createFlashcardSet(payload: {
    title: string;
    topic: string;
    targetPosition: string;
    cards: FlashcardCardItem[];
  }): Promise<ApiResponse<FlashcardSetItem>> {
    return apiClient.post('/admin/learning/flashcard-sets', payload);
  },

  async updateFlashcardSet(
    id: string,
    payload: {
      title: string;
      topic: string;
      targetPosition: string;
      cards: FlashcardCardItem[];
    }
  ): Promise<ApiResponse<FlashcardSetItem>> {
    return apiClient.put(`/admin/learning/flashcard-sets/${id}`, payload);
  },

  async deleteFlashcardSet(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/learning/flashcard-sets/${id}`);
  },

  // Individual Flashcards (legacy/fallback)
  async getFlashcards(params?: {
    page?: number;
    size?: number;
    tech?: string;
    level?: string;
  }): Promise<ApiResponse<PageResponse<FlashcardItem>>> {
    return apiClient.get('/admin/learning/flashcards', { params });
  },

  async createFlashcard(payload: Partial<FlashcardItem>): Promise<ApiResponse<FlashcardItem>> {
    return apiClient.post('/admin/learning/flashcards', payload);
  },

  async updateFlashcard(id: string, payload: Partial<FlashcardItem>): Promise<ApiResponse<FlashcardItem>> {
    return apiClient.put(`/admin/learning/flashcards/${id}`, payload);
  },

  async deleteFlashcard(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/learning/flashcards/${id}`);
  },

  // Quizzes
  async getQuizQuestions(params?: {
    page?: number;
    size?: number;
    tech?: string;
    level?: string;
  }): Promise<ApiResponse<PageResponse<QuizQuestionItem>>> {
    return apiClient.get('/admin/learning/quizzes', { params });
  },

  async createQuizQuestion(payload: Partial<QuizQuestionItem>): Promise<ApiResponse<QuizQuestionItem>> {
    return apiClient.post('/admin/learning/quizzes', payload);
  },

  async updateQuizQuestion(id: string, payload: Partial<QuizQuestionItem>): Promise<ApiResponse<QuizQuestionItem>> {
    return apiClient.put(`/admin/learning/quizzes/${id}`, payload);
  },

  async deleteQuizQuestion(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/learning/quizzes/${id}`);
  }
};
