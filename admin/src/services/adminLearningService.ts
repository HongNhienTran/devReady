import { apiClient } from '@/config/axiosClient';
import {
  ApiResponse,
  PageResponse,
  FlashcardItem,
  FlashcardSetItem,
  FlashcardCardItem,
  QuizQuestionItem,
  QuizSetItem,
  QuizQuestionDetailItem,
} from '@/types';

const mapBackendQuizToQuizSetItem = (item: any): QuizSetItem => {
  return {
    id: String(item.id),
    title: item.title,
    topic: item.topic || 'Chung',
    level: item.level || 'ALL',
    targetPosition: item.targetPosition || 'ALL',
    durationMinutes: item.durationMinutes ?? 20,
    passingScore: item.passingScore ?? 70,
    totalQuestions: item.totalQuestions ?? item.questions?.length ?? 0,
    total: item.totalQuestions ?? item.questions?.length ?? 0,
    questionsCount: item.totalQuestions ?? item.questions?.length ?? 0,
    isActive: item.isActive ?? true,
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
    questions: item.questions?.map((q: any) => ({
      id: String(q.id),
      quizId: String(item.id),
      questionText: q.content || q.questionText || '',
      codeSnippet: q.codeSnippet || '',
      explanation: q.answerSummary || q.referencesUrl || q.explanation || '',
      questionType: 'SINGLE_CHOICE',
      orderIndex: q.orderIndex,
      technology: item.topic,
      level: item.level,
      options: q.options?.map((opt: any) => ({
        id: String(opt.id),
        content: opt.content,
        isCorrect: opt.isCorrect ?? false,
        orderIndex: opt.orderIndex,
      })) || [],
    })) || [],
  };
};

export const adminLearningService = {
  // ==========================================
  // Flashcard Sets (Quản lý theo Bộ thẻ)
  // ==========================================
  async getFlashcardFilterOptions(): Promise<
    ApiResponse<{ technologies: string[]; positions: string[] }>
  > {
    return apiClient.get('/admin/learning/flashcard-sets/filter-options');
  },

  async getFlashcardSets(params?: {
    page?: number;
    size?: number;
    search?: string;
    topic?: string;
    position?: string;
    sort?: string;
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

  async importFlashcards(file: File): Promise<ApiResponse<{ setsCreated: number; flashcardsCreated: number }>> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/admin/learning/flashcard-sets/import', formData);
  },

  /** Import nhiều bộ quiz từ Excel (mỗi dòng là một đáp án). Lỗi validation trả về data: ImportError[]. */
  async importQuizzes(
    file: File
  ): Promise<ApiResponse<{ quizzesCreated: number; questionsCreated: number; optionsCreated: number }>> {
    const formData = new FormData();
    formData.append('file', file);
    return apiClient.post('/admin/learning/quizzes/import', formData);
  },

  // Individual Flashcards
  async getFlashcards(params?: {
    page?: number;
    size?: number;
    tech?: string;
    level?: string;
  }): Promise<ApiResponse<PageResponse<FlashcardItem>>> {
    return apiClient.get('/admin/learning/flashcards', { params });
  },

  async getFlashcard(id: string): Promise<ApiResponse<FlashcardItem>> {
    return apiClient.get(`/admin/learning/flashcards/${id}`);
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

  // ==========================================
  // Quiz Sets (Quản lý theo Bộ đề thi từ CSDL)
  // ==========================================
  async getQuizTopics(): Promise<ApiResponse<string[]>> {
    return apiClient.get('/quizzes/topics');
  },

  async getQuizFilterOptions(): Promise<
    ApiResponse<{ technologies: string[]; positions: string[] }>
  > {
    try {
      const [flashcardOpts, quizTopics] = await Promise.all([
        this.getFlashcardFilterOptions().catch(() => ({ data: { technologies: [], positions: [] } } as any)),
        this.getQuizTopics().catch(() => ({ data: [] } as any)),
      ]);
      const topicSet = new Set<string>();
      (quizTopics.data || []).forEach((t: string) => t && topicSet.add(t));
      (flashcardOpts.data?.technologies || []).forEach((t: string) => t && topicSet.add(t));

      return {
        success: true,
        status: 200,
        message: 'OK',
        timestamp: new Date().toISOString(),
        data: {
          technologies: Array.from(topicSet),
          positions: flashcardOpts.data?.positions || [],
        },
      };
    } catch {
      return {
        success: true,
        status: 200,
        message: 'OK',
        timestamp: new Date().toISOString(),
        data: {
          technologies: [],
          positions: [],
        },
      };
    }
  },

  async getQuizSets(params?: {
    page?: number;
    size?: number;
    search?: string;
    topic?: string;
    position?: string;
    level?: string;
  }): Promise<ApiResponse<PageResponse<QuizSetItem>>> {
    const queryParams: Record<string, any> = {
      page: params?.page ?? 0,
      size: params?.size ?? 10,
    };
    if (params?.search?.trim()) queryParams.search = params.search.trim();
    if (params?.topic && params.topic !== 'ALL') queryParams.topic = params.topic;
    if (params?.position && params.position !== 'ALL') queryParams.targetPosition = params.position;
    if (params?.level && params.level !== 'ALL') queryParams.level = params.level;

    const res = await apiClient.get<ApiResponse<any>>('/quizzes', { params: queryParams });
    const pageData = res.data?.data || res.data;

    const rawList = pageData?.content || pageData?.items || [];
    const mappedList: QuizSetItem[] = rawList.map(mapBackendQuizToQuizSetItem);

    return {
      success: true,
      status: 200,
      message: 'OK',
      timestamp: new Date().toISOString(),
      data: {
        content: mappedList,
        items: mappedList,
        page: pageData?.number ?? pageData?.page ?? 0,
        size: pageData?.size ?? (params?.size ?? 10),
        totalElements: pageData?.totalElements ?? mappedList.length,
        totalPages: pageData?.totalPages ?? 1,
      },
    };
  },

  async getQuizSetDetail(id: string): Promise<ApiResponse<QuizSetItem>> {
    const res = await apiClient.get<ApiResponse<any>>(`/quizzes/${id}`);
    const item = res.data?.data || res.data;
    if (!item) {
      throw new Error('Không tìm thấy bộ đề thi');
    }
    return {
      success: true,
      status: 200,
      message: 'OK',
      timestamp: new Date().toISOString(),
      data: mapBackendQuizToQuizSetItem(item),
    };
  },

  async createQuizSet(payload: {
    title: string;
    topic: string;
    level?: string;
    targetPosition?: string;
    durationMinutes: number;
    passingScore?: number;
    questions?: QuizQuestionDetailItem[];
  }): Promise<ApiResponse<QuizSetItem>> {
    const backendPayload = {
      title: payload.title,
      topic: payload.topic,
      level: payload.level || 'INTERN',
      targetPosition: payload.targetPosition || 'FRONTEND_DEVELOPER',
      durationMinutes: payload.durationMinutes || 20,
      passingScore: payload.passingScore ?? 70,
      questions: payload.questions?.map((q, idx) => ({
        id: q.id && !isNaN(Number(q.id)) ? Number(q.id) : undefined,
        content: q.questionText || '',
        questionText: q.questionText || '',
        codeSnippet: q.codeSnippet ? q.codeSnippet.trim() : null,
        answerSummary: q.explanation || q.answerSummary || '',
        explanation: q.explanation || q.answerSummary || '',
        orderIndex: q.orderIndex ?? (idx + 1),
        options: q.options?.map((opt, optIdx) => ({
          id: opt.id && !isNaN(Number(opt.id)) ? Number(opt.id) : undefined,
          content: opt.content,
          isCorrect: Boolean(opt.isCorrect),
          orderIndex: opt.orderIndex ?? (optIdx + 1),
        })),
      })),
    };
    const res = await apiClient.post<ApiResponse<any>>('/quizzes', backendPayload);
    const created = res.data?.data || res.data;
    return {
      success: true,
      status: 201,
      message: 'Tạo bộ đề thi thành công',
      timestamp: new Date().toISOString(),
      data: mapBackendQuizToQuizSetItem(created),
    };
  },

  async updateQuizSet(
    id: string,
    payload: {
      title: string;
      topic: string;
      level?: string;
      targetPosition?: string;
      durationMinutes: number;
      passingScore?: number;
      questions?: QuizQuestionDetailItem[];
    }
  ): Promise<ApiResponse<QuizSetItem>> {
    const backendPayload = {
      title: payload.title,
      topic: payload.topic,
      level: payload.level || 'INTERN',
      targetPosition: payload.targetPosition || 'FRONTEND_DEVELOPER',
      durationMinutes: payload.durationMinutes || 20,
      passingScore: payload.passingScore ?? 70,
      isActive: true,
      questions: payload.questions?.map((q, idx) => ({
        id: q.id && !isNaN(Number(q.id)) ? Number(q.id) : undefined,
        content: q.questionText || '',
        questionText: q.questionText || '',
        codeSnippet: q.codeSnippet ? q.codeSnippet.trim() : null,
        answerSummary: q.explanation || q.answerSummary || '',
        explanation: q.explanation || q.answerSummary || '',
        orderIndex: q.orderIndex ?? (idx + 1),
        options: q.options?.map((opt, optIdx) => ({
          id: opt.id && !isNaN(Number(opt.id)) ? Number(opt.id) : undefined,
          content: opt.content,
          isCorrect: Boolean(opt.isCorrect),
          orderIndex: opt.orderIndex ?? (optIdx + 1),
        })),
      })),
    };
    const res = await apiClient.put<ApiResponse<any>>(`/quizzes/${id}`, backendPayload);
    const updated = res.data?.data || res.data;
    return {
      success: true,
      status: 200,
      message: 'Cập nhật bộ đề thi thành công',
      timestamp: new Date().toISOString(),
      data: mapBackendQuizToQuizSetItem(updated),
    };
  },

  async deleteQuizSet(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/quizzes/${id}`);
  },

  // ==========================================
  // Individual Quiz Questions (Kho câu hỏi lẻ / Ngân hàng câu hỏi)
  // ==========================================
  async getQuizQuestions(params?: {
    page?: number;
    size?: number;
    search?: string;
    tech?: string;
    level?: string;
    position?: string;
    sort?: string;
  }): Promise<ApiResponse<PageResponse<QuizQuestionItem>>> {
    return apiClient.get('/admin/learning/quizzes', { params });
  },

  async getQuizQuestionById(id: string): Promise<ApiResponse<QuizQuestionItem>> {
    return apiClient.get(`/admin/learning/quizzes/${id}`);
  },

  async createQuizQuestion(payload: Partial<QuizQuestionItem>): Promise<ApiResponse<QuizQuestionItem>> {
    return apiClient.post('/admin/learning/quizzes', payload);
  },

  async updateQuizQuestion(id: string, payload: Partial<QuizQuestionItem>): Promise<ApiResponse<QuizQuestionItem>> {
    return apiClient.put(`/admin/learning/quizzes/${id}`, payload);
  },

  async deleteQuizQuestion(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/admin/learning/quizzes/${id}`);
  },
};
