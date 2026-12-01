import { apiClient } from '@/config/axiosClient';

export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

export interface SkillGapItem {
  skillName: string;
  cvMissingCount: number;
  questionBankCount: number;
  flashcardCount: number;
  quizCount: number;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
  recommendation: string;
}

export interface AdminAiInsightsResponse {
  aiGenerated: boolean;
  generatedAt: string;
  executiveSummary: string[];
  skillGaps: SkillGapItem[];
}

export interface AdminQuestionDuplicateResponse {
  id: string;
  question: string;
  category: string;
  targetPositions: string[];
  similarityPercent: number;
}

export interface AdminAiQuestionDraftRequest {
  position: string;
  targetLevel?: string;
  difficultyLevel?: string;
  questionType: string;
  topicHint?: string;
}

export interface AdminAiQuestionDraftResponse {
  question: string;
  answerDetail: string;
  category: string;
  expectedKeywords: string | string[];
  targetLevel?: string;
  difficultyLevel?: string;
  codeExamples?:
    | string
    | Array<{
        id?: string;
        language?: string;
        title?: string;
        code?: string;
      }>;
}

export const adminAiService = {
  getInsights: (): Promise<ApiResponse<AdminAiInsightsResponse>> => {
    return apiClient.get('/admin/ai/insights', { timeout: 45000 });
  },

  checkDuplicateQuestion: (
    question: string
  ): Promise<ApiResponse<AdminQuestionDuplicateResponse[]>> => {
    return apiClient.post(
      '/admin/ai/questions/check-duplicate',
      { question },
      { timeout: 30000 }
    );
  },

  generateQuestionDraft: (
    payload: AdminAiQuestionDraftRequest
  ): Promise<ApiResponse<AdminAiQuestionDraftResponse>> => {
    return apiClient.post('/admin/ai/questions/generate-draft', payload, {
      timeout: 45000,
    });
  },
};
