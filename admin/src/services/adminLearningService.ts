import { apiClient } from '@/config/axiosClient';
import { ApiResponse, PageResponse, FlashcardItem, QuizQuestionItem } from '@/types';

export const adminLearningService = {
  // Flashcards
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
