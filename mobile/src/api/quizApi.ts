import { apiClient } from './client';
import { API_CONFIG } from '../config/apiConfig';
import {
  QuizItem,
  QuizPageResponse,
  QuizFilterParams,
  QuizAttemptResponse,
  QuizAnswerRequest,
  SavedAnswerItem,
  SubmitQuizRequest,
  QuizResultResponse,
  QuizAttemptHistoryItem,
  QuizMode,
} from '../types';

export const quizApi = {
  /**
   * Lấy danh sách bài Quiz phân trang từ Database kèm bộ lọc
   */
  getQuizzes: async (params?: QuizFilterParams): Promise<QuizPageResponse> => {
    const page = params?.page ?? 0;
    const size = params?.size ?? 10;
    const res = await apiClient.get(API_CONFIG.endpoints.quizzes.list, {
      params: {
        page,
        size,
        targetPosition: params?.targetPosition || undefined,
        topic: params?.topic || undefined,
        level: params?.level || undefined,
        search: params?.search || undefined,
      },
    });
    const payload = res.data?.data || res.data;
    return {
      content: Array.isArray(payload?.content) ? payload.content : [],
      totalElements: payload?.totalElements ?? 0,
      totalPages: payload?.totalPages ?? 0,
      number: payload?.number ?? page,
      size: payload?.size ?? size,
      first: payload?.first ?? true,
      last: payload?.last ?? true,
    };
  },

  /**
   * Lấy danh sách các topics trắc nghiệm từ Database
   */
  getTopics: async (): Promise<string[]> => {
    try {
      const res = await apiClient.get(API_CONFIG.endpoints.quizzes.topics);
      const payload = res.data?.data || res.data;
      return Array.isArray(payload) ? payload : [];
    } catch (err) {
      console.log('Error loading quiz topics:', err);
      return [];
    }
  },

  /**
   * Lấy chi tiết Quiz
   */
  getQuizDetail: async (quizId: number | string): Promise<QuizItem> => {
    const res = await apiClient.get(API_CONFIG.endpoints.quizzes.detail(quizId));
    return res.data?.data || res.data;
  },

  /**
   * Bắt đầu một lượt làm bài Quiz (PRACTICE hoặc EXAM)
   */
  startAttempt: async (
    quizId: number | string,
    mode: QuizMode = 'EXAM'
  ): Promise<QuizAttemptResponse> => {
    const res = await apiClient.post(
      API_CONFIG.endpoints.quizAttempts.start(quizId),
      null,
      { params: { mode } }
    );
    return res.data?.data || res.data;
  },

  /**
   * Lưu câu trả lời cho một câu hỏi
   */
  saveAnswer: async (
    attemptId: number | string,
    payload: QuizAnswerRequest
  ): Promise<SavedAnswerItem> => {
    const res = await apiClient.put(
      API_CONFIG.endpoints.quizAttempts.saveAnswer(attemptId),
      payload
    );
    return res.data?.data || res.data;
  },

  /**
   * Nộp bài Quiz và nhận kết quả chấm điểm
   */
  submitAttempt: async (
    attemptId: number | string,
    payload?: SubmitQuizRequest
  ): Promise<QuizResultResponse> => {
    const res = await apiClient.post(
      API_CONFIG.endpoints.quizAttempts.submit(attemptId),
      payload || {}
    );
    return res.data?.data || res.data;
  },

  /**
   * Lấy kết quả bài thi đã hoàn thành để xem lại
   */
  getAttemptResult: async (attemptId: number | string): Promise<QuizResultResponse> => {
    const res = await apiClient.get(API_CONFIG.endpoints.quizAttempts.result(attemptId));
    return res.data?.data || res.data;
  },

  /**
   * Lấy lịch sử làm bài trắc nghiệm của candidate từ Database
   */
  getMyHistory: async (): Promise<QuizAttemptHistoryItem[]> => {
    try {
      const res = await apiClient.get(API_CONFIG.endpoints.quizAttempts.myHistory);
      const payload = res.data?.data || res.data;
      return Array.isArray(payload) ? payload : [];
    } catch (err) {
      console.log('Error loading quiz history:', err);
      return [];
    }
  },
};
