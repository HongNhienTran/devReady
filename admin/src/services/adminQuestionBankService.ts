import { apiClient } from '@/config/axiosClient';
import { ApiResponse, PageResponse, AdminQuestionBankItem, AdminQuestionBankRequest } from '@/types';

export interface QuestionBankQueryParams {
  search?: string;
  position?: string;
  level?: string;
  category?: string;
  questionType?: string;
  page?: number;
  size?: number;
}

export interface QuestionBankStats {
  totalQuestions: number;
  categories: string[];
  questionTypes?: string[];
  positions?: string[];
}

export interface QuestionBankBatchImportPayload {
  questions: AdminQuestionBankRequest[];
  overwriteDuplicates?: boolean;
}

export interface QuestionBankBatchImportResult {
  totalReceived: number;
  importedCount: number;
  updatedCount: number;
  skippedCount: number;
}

export const adminQuestionBankService = {
  async getQuestions(
    params?: QuestionBankQueryParams
  ): Promise<ApiResponse<PageResponse<AdminQuestionBankItem>>> {
    return apiClient.get('/admin/question-bank', { params });
  },

  async getStats(): Promise<ApiResponse<QuestionBankStats>> {
    return apiClient.get('/admin/question-bank/stats');
  },

  async getById(id: string): Promise<ApiResponse<AdminQuestionBankItem>> {
    return apiClient.get(`/admin/question-bank/${id}`);
  },

  async create(payload: AdminQuestionBankRequest): Promise<ApiResponse<AdminQuestionBankItem>> {
    return apiClient.post('/admin/question-bank', payload);
  },

  async importBatch(
    payload: QuestionBankBatchImportPayload
  ): Promise<ApiResponse<QuestionBankBatchImportResult>> {
    return apiClient.post('/admin/question-bank/batch', payload);
  },

  async update(id: string, payload: AdminQuestionBankRequest): Promise<ApiResponse<AdminQuestionBankItem>> {
    return apiClient.put(`/admin/question-bank/${id}`, payload);
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/question-bank/${id}`);
  },
};

