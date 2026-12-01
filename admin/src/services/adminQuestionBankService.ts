import { apiClient } from '@/config/axiosClient';
import { ApiResponse, PageResponse, AdminQuestionBankItem, AdminQuestionBankRequest } from '@/types';

export interface QuestionBankQueryParams {
  search?: string;
  position?: string;
  targetLevel?: string;
  difficultyLevel?: string;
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
  targetLevels?: string[];
  difficultyLevels?: string[];
  targetLevelCounts?: Record<string, number>;
  difficultyLevelCounts?: Record<string, number>;
}

export interface QuestionBankBatchImportPayload {
  questions: AdminQuestionBankRequest[];
  /** Dòng tiêu đề (dòng 1) của file Excel để backend kiểm tra đúng 11 cột */
  headers: string[];
  overwriteDuplicates?: boolean;
}

export interface QuestionBankImportFieldError {
  /** Tên cột Excel; null nếu lỗi cả dòng */
  column: string | null;
  message: string;
}

/** dryRun: VALID | DUPLICATE_IN_DB | INVALID — import: IMPORTED | UPDATED | SKIPPED_DUPLICATE | INVALID */
export type QuestionBankImportRowStatus =
  | 'VALID'
  | 'DUPLICATE_IN_DB'
  | 'INVALID'
  | 'IMPORTED'
  | 'UPDATED'
  | 'SKIPPED_DUPLICATE';

export interface QuestionBankImportRowResult {
  rowNumber: number;
  status: QuestionBankImportRowStatus;
  errors: QuestionBankImportFieldError[];
}

export interface QuestionBankBatchImportResult {
  dryRun: boolean;
  totalReceived: number;
  validCount: number;
  duplicateInDbCount: number;
  invalidCount: number;
  importedCount: number;
  updatedCount: number;
  skippedCount: number;
  failedCount: number;
  headerErrors: string[];
  rows: QuestionBankImportRowResult[];
}

/** File lớn có thể cần nhiều thời gian hơn timeout mặc định 15s */
const BATCH_IMPORT_TIMEOUT_MS = 120000;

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

  /** Kiểm tra dữ liệu Excel trước khi import (không ghi CSDL) */
  async validateBatch(
    payload: QuestionBankBatchImportPayload
  ): Promise<ApiResponse<QuestionBankBatchImportResult>> {
    return apiClient.post('/admin/question-bank/batch/validate', payload, {
      timeout: BATCH_IMPORT_TIMEOUT_MS,
    });
  },

  async importBatch(
    payload: QuestionBankBatchImportPayload
  ): Promise<ApiResponse<QuestionBankBatchImportResult>> {
    return apiClient.post('/admin/question-bank/batch', payload, {
      timeout: BATCH_IMPORT_TIMEOUT_MS,
    });
  },

  async update(id: string, payload: AdminQuestionBankRequest): Promise<ApiResponse<AdminQuestionBankItem>> {
    return apiClient.put(`/admin/question-bank/${id}`, payload);
  },

  async delete(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/question-bank/${id}`);
  },
};

