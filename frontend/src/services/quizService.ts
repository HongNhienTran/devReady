import { apiClient } from '@/config/axiosClient';

export interface QuizOptionItem {
  id: number;
  content: string;
  isCorrect?: boolean;
  orderIndex: number;
  explanation?: string;
}

export interface QuizQuestionItem {
  id: number;
  content: string;
  codeSnippet?: string;
  shortAnswer?: string;
  /** Tóm tắt đáp án / giải thích chung của câu (chỉ có khi xem ôn tập hoặc ADMIN) */
  answerSummary?: string;
  referencesUrl?: string;
  explanation?: string;
  orderIndex: number;
  options: QuizOptionItem[];
}

export interface QuizItem {
  id: number;
  title: string;
  topic?: string;
  level?: string;
  targetPosition?: string;
  durationMinutes: number;
  totalQuestions: number;
  passingScore?: number;
  isActive?: boolean;
  createdAt: string;
  updatedAt?: string;
  questions?: QuizQuestionItem[];
  /** Trạng thái làm bài của user hiện tại (chỉ có khi đã đăng nhập) */
  userAttemptStatus?: QuizUserAttemptStatus | null;
  /** Điểm cao nhất (%) trong các lượt đã nộp */
  bestScore?: number | null;
}

export type QuizUserAttemptStatus = 'NOT_ATTEMPTED' | 'IN_PROGRESS' | 'FAILED' | 'PASSED';
export type QuizAttemptStatusFilter = 'ALL' | 'NOT_ATTEMPTED' | 'FAILED' | 'PASSED';
export type QuizSortOption = 'newest' | 'duration_asc' | 'questions_desc' | 'title_asc';

export interface QuizPageResponse {
  content: QuizItem[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface SavedAnswerItem {
  questionId: number;
  selectedOptionId?: number;
  isCorrect?: boolean;
}

export interface QuizAttemptResponse {
  id: number;
  quizId: number;
  quizTitle: string;
  topic?: string;
  mode: 'PRACTICE' | 'EXAM';
  durationMinutes: number;
  startedAt: string;
  status: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  questions: QuizQuestionItem[];
  savedAnswers: SavedAnswerItem[];
}

export interface QuizAnswerRequest {
  questionId: number;
  selectedOptionId?: number;
  currentQuestionIndex?: number;
}

export interface SubmitQuizRequest {
  answers?: QuizAnswerRequest[];
  timeSpentSeconds?: number;
}

export interface QuestionReviewItem {
  questionId: number;
  content: string;
  codeSnippet?: string;
  shortAnswer?: string;
  referencesUrl?: string;
  explanation?: string;
  orderIndex: number;
  selectedOptionId?: number;
  correctOptionId?: number;
  isCorrect: boolean;
  options: QuizOptionItem[];
}

export interface QuizResultResponse {
  attemptId: number;
  quizId: number;
  quizTitle: string;
  topic?: string;
  mode: 'PRACTICE' | 'EXAM';
  score: number;
  passingScore?: number;
  isPassed?: boolean;
  totalQuestions: number;
  totalCorrect: number;
  timeSpentSeconds: number;
  startedAt: string;
  submittedAt: string;
  status: string;
  questionReviews: QuestionReviewItem[];
}

export interface QuizAttemptHistoryItem {
  id: number;
  quizId: number;
  quizTitle: string;
  topic?: string;
  mode: 'PRACTICE' | 'EXAM';
  score?: number | null;
  passingScore?: number;
  isPassed?: boolean;
  totalQuestions: number;
  totalCorrect: number;
  durationMinutes?: number;
  /** Thời gian làm bài thực tế (giây) — BE trả về trường `durationSeconds` */
  durationSeconds?: number | null;
  timeSpentSeconds?: number;
  status: string;
  startedAt: string;
  submittedAt?: string | null;
}

export interface QuizFilterParams {
  targetPosition?: string[];
  topic?: string[];
  level?: string;
  search?: string;
  attemptStatus?: QuizAttemptStatusFilter;
  sort?: QuizSortOption;
  page?: number;
  size?: number;
}

const nonEmpty = (values?: string[]) => {
  const cleaned = (values ?? []).map((v) => v?.trim()).filter(Boolean) as string[];
  return cleaned.length > 0 ? cleaned : undefined;
};

export const quizService = {
  /**
   * Lấy danh sách bài Quiz phân trang từ Database kèm bộ lọc
   */
  getQuizzes: async (params?: QuizFilterParams): Promise<QuizPageResponse> => {
    const page = params?.page ?? 0;
    const size = params?.size ?? 9;
    const res: any = await apiClient.get('/quizzes', {
      params: {
        page,
        size,
        targetPosition: nonEmpty(params?.targetPosition),
        topic: nonEmpty(params?.topic),
        level: params?.level || undefined,
        search: params?.search?.trim() || undefined,
        attemptStatus: params?.attemptStatus && params.attemptStatus !== 'ALL' ? params.attemptStatus : undefined,
        sort: params?.sort && params.sort !== 'newest' ? params.sort : undefined,
      },
      // Spring bind List<String> từ dạng lặp key: topic=a&topic=b (không dùng topic[]=a)
      paramsSerializer: { indexes: null },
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
  getQuiz: async (quizId: number | string): Promise<QuizItem> => {
    const res: any = await apiClient.get(`/quizzes/${quizId}`);
    return res?.data ?? res;
  },

  /**
   * Lấy chi tiết Quiz cho trang xem trước. Ném lỗi (không nuốt) để trang hiển thị trạng thái lỗi;
   * user thường nhận câu hỏi đã ẩn đáp án/giải thích.
   */
  getQuizById: async (quizId: number | string): Promise<QuizItem> => {
    const res: any = await apiClient.get(`/quizzes/${quizId}`);
    const payload = res?.data ?? res;
    if (!payload || typeof payload !== 'object' || payload.id == null) {
      throw new Error('Dữ liệu bài trắc nghiệm không hợp lệ');
    }
    const questions: QuizQuestionItem[] = Array.isArray(payload.questions)
      ? [...payload.questions]
          .map((q: QuizQuestionItem) => ({
            ...q,
            options: Array.isArray(q?.options)
              ? [...q.options].sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
              : [],
          }))
          .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
      : [];
    return { ...payload, questions };
  },

  /**
   * Bắt đầu một lượt làm bài Quiz theo chế độ (PRACTICE hoặc EXAM)
   */
  startAttempt: async (quizId: number | string, mode: 'PRACTICE' | 'EXAM' = 'EXAM'): Promise<QuizAttemptResponse> => {
    const res: any = await apiClient.post(`/quiz-attempts/${quizId}/start`, null, {
      params: { mode },
    });
    return res?.data ?? res;
  },

  /**
   * Lưu đáp án cho một câu hỏi trong lượt thi
   */
  saveAnswer: async (attemptId: number | string, payload: QuizAnswerRequest): Promise<SavedAnswerItem> => {
    const res: any = await apiClient.put(`/quiz-attempts/${attemptId}/answers`, payload);
    return res?.data ?? res;
  },

  /**
   * Nộp bài Quiz và nhận kết quả chấm điểm
   */
  submitAttempt: async (attemptId: number | string, payload?: SubmitQuizRequest): Promise<QuizResultResponse> => {
    const res: any = await apiClient.post(`/quiz-attempts/${attemptId}/submit`, payload || {});
    return res?.data ?? res;
  },

  /**
   * Lấy kết quả bài thi đã hoàn thành để xem lại
   */
  getAttemptResult: async (attemptId: number | string): Promise<QuizResultResponse> => {
    const res: any = await apiClient.get(`/quiz-attempts/${attemptId}/result`);
    return res?.data ?? res;
  },

  /**
   * Lấy lịch sử làm bài trắc nghiệm của candidate từ Database.
   * Truyền `quizId` để chỉ lấy các lượt của một đề. Mặc định lỗi được nuốt (trả mảng rỗng);
   * truyền `{ throwOnError: true }` để tự xử lý lỗi (vd: hiển thị nút "Thử lại").
   */
  getMyHistory: async (
    quizId?: number | string,
    options?: { throwOnError?: boolean }
  ): Promise<QuizAttemptHistoryItem[]> => {
    try {
      const res: any = await apiClient.get('/quiz-attempts/my-history', {
        params: quizId != null && quizId !== '' ? { quizId } : undefined,
      });
      const payload = res?.data ?? res;
      return Array.isArray(payload) ? payload : [];
    } catch (err) {
      if (options?.throwOnError) throw err;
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

  /**
   * Lấy danh sách level (mức độ) thực tế của các Quiz đang hoạt động trong Database
   */
  getLevels: async (): Promise<string[]> => {
    try {
      const res: any = await apiClient.get('/quizzes/levels');
      const payload = res?.data ?? res;
      return Array.isArray(payload) ? payload : [];
    } catch (err) {
      console.warn('>>> Không thể tải danh sách level từ Database:', err);
      return [];
    }
  },

  getWrongQuestions: async (): Promise<
    Array<{
      questionId: number;
      quizId: number;
      quizTitle: string;
      content: string;
      codeSnippet?: string;
      answerSummary?: string;
      lastSelectedOptionId?: number;
      options: Array<{
        id: number;
        content: string;
        isCorrect: boolean;
        explanation?: string;
      }>;
    }>
  > => {
    try {
      const res: any = await apiClient.get('/quiz-attempts/wrong-questions');
      const payload = res?.data ?? res;
      return Array.isArray(payload) ? payload : [];
    } catch (err) {
      console.warn('>>> Không thể tải Wrong Answer Bank:', err);
      return [];
    }
  },
};
