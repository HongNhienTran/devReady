import { apiClient } from '@/config/axiosClient';

export interface QuizOptionItem {
  id: string;
  content: string;
  orderIndex: number;
}

export interface QuizQuestionItem {
  id: string;
  content: string;
  explanation?: string;
  orderIndex: number;
  options: QuizOptionItem[];
}

export interface QuizItem {
  id: string;
  title: string;
  topic?: string;
  duration: number; // Thời gian làm bài (phút)
  createdAt: string;
  updatedAt?: string;
  questions?: QuizQuestionItem[];
}

export interface QuizPageResponse {
  content: QuizItem[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface QuizAttemptResponse {
  id: string;
  quizId: string;
  startedAt: string;
  completedAt?: string | null;
  score?: number | null;
  totalQuestions?: number;
  correctAnswers?: number;
}

export interface SubmitQuizAnswerItem {
  questionId: string;
  selectedOptionId: string;
}

export interface SubmitQuizRequest {
  answers: SubmitQuizAnswerItem[];
  durationSeconds?: number;
}

export interface QuizResultResponse {
  attemptId: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  completedAt: string;
}

export interface QuizAttemptHistoryItem {
  id: string;
  quizId: string;
  quizTitle: string;
  topic?: string;
  score?: number | null;
  totalQuestions: number;
  correctAnswers: number;
  durationMinutes?: number;
  status: string;
  startedAt: string;
  submittedAt?: string | null;
}

export const quizService = {
  /**
   * Lấy danh sách bài Quiz phân trang từ Database
   */
  getQuizzes: async (page = 0, size = 9): Promise<QuizPageResponse> => {
    const res: any = await apiClient.get('/quizzes', {
      params: { page, size },
    });
    const payload = res?.data ?? res;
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
   * Lấy thông tin chi tiết một bài Quiz và danh sách câu hỏi
   */
  getQuiz: async (quizId: string): Promise<QuizItem> => {
    const res: any = await apiClient.get(`/quizzes/${quizId}`);
    return res?.data ?? res;
  },

  /**
   * Bắt đầu một lượt làm bài Quiz
   */
  startAttempt: async (quizId: string): Promise<QuizAttemptResponse> => {
    const res: any = await apiClient.post(`/quiz-attempts/${quizId}/start`);
    return res?.data ?? res;
  },

  /**
   * Nộp bài Quiz và nhận kết quả chấm điểm
   */
  submitAttempt: async (attemptId: string, payload: SubmitQuizRequest): Promise<QuizResultResponse> => {
    const res: any = await apiClient.post(`/quiz-attempts/${attemptId}/submit`, payload);
    return res?.data ?? res;
  },

  /**
   * Lấy lịch sử làm bài trắc nghiệm của candidate từ Database
   */
  getMyHistory: async (): Promise<QuizAttemptHistoryItem[]> => {
    try {
      const res: any = await apiClient.get('/quiz-attempts/my-history');
      const payload = res?.data ?? res;
      return Array.isArray(payload) ? payload : [];
    } catch (err) {
      console.warn('>>> Không thể tải lịch sử làm bài Quiz từ Database:', err);
      return [];
    }
  },

  /**
   * Lấy danh sách các topics/công nghệ trắc nghiệm thực tế từ Database
   */
  getTopics: async (): Promise<string[]> => {
    try {
      const res: any = await apiClient.get('/quizzes/topics');
      const payload = res?.data ?? res;
      return Array.isArray(payload) ? payload : [];
    } catch (err) {
      console.warn('>>> Không thể tải danh sách topics từ Database:', err);
      return [];
    }
  },
};
