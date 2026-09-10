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

// Key for local storage mock/cache for Quiz Sets
const LOCAL_QUIZ_SETS_KEY = 'devready_admin_quiz_sets_v1';

const getLocalQuizSets = (): QuizSetItem[] => {
  try {
    const saved = localStorage.getItem(LOCAL_QUIZ_SETS_KEY);
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Error reading local quiz sets:', e);
  }
  const defaultSets: QuizSetItem[] = [
    {
      id: 'qset-1',
      title: 'Đề thi Cú pháp & Phương thức JavaScript Cốt Lõi',
      topic: 'JavaScript',
      level: 'INTERN',
      targetPosition: 'FRONTEND_DEVELOPER',
      durationMinutes: 20,
      passingScore: 70,
      totalQuestions: 5,
      total: 5,
      questionsCount: 5,
      isActive: true,
      createdAt: new Date().toISOString(),
      questions: [
        {
          id: 'q1-1',
          questionText: 'Trong JavaScript, kết quả của `typeof NaN` là gì?',
          explanation: 'NaN có kiểu dữ liệu là number theo chuẩn ECMAScript.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 1,
          technology: 'JavaScript',
          level: 'INTERN',
          options: [
            { id: 'opt-1', content: "'number'", isCorrect: true, orderIndex: 1 },
            { id: 'opt-2', content: "'NaN'", isCorrect: false, orderIndex: 2 },
            { id: 'opt-3', content: "'undefined'", isCorrect: false, orderIndex: 3 },
            { id: 'opt-4', content: "'object'", isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q1-2',
          questionText: 'Toán tử nào so sánh nghiêm ngặt cả giá trị và kiểu dữ liệu?',
          explanation: 'Toán tử === kiểm tra strict equality không ép kiểu (type coercion).',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 2,
          technology: 'JavaScript',
          level: 'INTERN',
          options: [
            { id: 'opt-5', content: '==', isCorrect: false, orderIndex: 1 },
            { id: 'opt-6', content: '===', isCorrect: true, orderIndex: 2 },
            { id: 'opt-7', content: '=', isCorrect: false, orderIndex: 3 },
            { id: 'opt-8', content: '!=', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q1-3',
          questionText: 'Phương thức mảng nào trả về mảng mới chứa các phần tử thỏa điều kiện?',
          codeSnippet: 'const numbers = [1, 2, 3, 4, 5];\nconst evens = numbers.filter(n => n % 2 === 0);',
          explanation: 'Array.prototype.filter() lọc các phần tử và trả về mảng mới mà không làm thay đổi mảng gốc.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 3,
          technology: 'JavaScript',
          level: 'INTERN',
          options: [
            { id: 'opt-9', content: 'filter()', isCorrect: true, orderIndex: 1 },
            { id: 'opt-10', content: 'map()', isCorrect: false, orderIndex: 2 },
            { id: 'opt-11', content: 'forEach()', isCorrect: false, orderIndex: 3 },
            { id: 'opt-12', content: 'reduce()', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q1-4',
          questionText: 'Đoạn code sau in ra giá trị gì?',
          codeSnippet: 'console.log(1 + "2" + 3);',
          explanation: 'Phép cộng số với chuỗi sẽ thực hiện nối chuỗi: 1 + "2" = "12", tiếp tục "12" + 3 = "123".',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 4,
          technology: 'JavaScript',
          level: 'INTERN',
          options: [
            { id: 'opt-13', content: '"123"', isCorrect: true, orderIndex: 1 },
            { id: 'opt-14', content: '6', isCorrect: false, orderIndex: 2 },
            { id: 'opt-15', content: '"15"', isCorrect: false, orderIndex: 3 },
            { id: 'opt-16', content: 'NaN', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q1-5',
          questionText: 'Closure trong JavaScript là gì?',
          explanation: 'Closure là một hàm ghi nhớ phạm vi lexical scope cha của nó ngay cả khi hàm cha đã thực thi xong.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 5,
          technology: 'JavaScript',
          level: 'INTERN',
          options: [
            { id: 'opt-17', content: 'Một hàm có thể truy cập biến thuộc lexical scope của hàm cha', isCorrect: true, orderIndex: 1 },
            { id: 'opt-18', content: 'Một biến toàn cục', isCorrect: false, orderIndex: 2 },
            { id: 'opt-19', content: 'Một phương thức bất đồng bộ', isCorrect: false, orderIndex: 3 },
            { id: 'opt-20', content: 'Một kiểu dữ liệu nguyên thủy', isCorrect: false, orderIndex: 4 },
          ],
        },
      ],
    },
    {
      id: 'qset-2',
      title: 'Java Core & Collections Framework Assessment',
      topic: 'Java',
      level: 'JUNIOR',
      targetPosition: 'BACKEND_DEVELOPER',
      durationMinutes: 25,
      passingScore: 75,
      totalQuestions: 5,
      total: 5,
      questionsCount: 5,
      isActive: true,
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      questions: [
        {
          id: 'q2-1',
          questionText: 'Collection nào trong Java không cho phép phần tử trùng lặp (duplicate elements)?',
          explanation: 'Set Interface (như HashSet, TreeSet) đảm bảo các phần tử là duy nhất.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 1,
          technology: 'Java',
          level: 'JUNIOR',
          options: [
            { id: 'opt-21', content: 'Set', isCorrect: true, orderIndex: 1 },
            { id: 'opt-22', content: 'List', isCorrect: false, orderIndex: 2 },
            { id: 'opt-23', content: 'ArrayList', isCorrect: false, orderIndex: 3 },
            { id: 'opt-24', content: 'Vector', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q2-2',
          questionText: 'Từ khóa nào dùng để ngăn chặn việc kế thừa class trong Java?',
          explanation: 'Từ khóa final đặt trước class ngăn không cho class con kế thừa.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 2,
          technology: 'Java',
          level: 'JUNIOR',
          options: [
            { id: 'opt-25', content: 'final', isCorrect: true, orderIndex: 1 },
            { id: 'opt-26', content: 'static', isCorrect: false, orderIndex: 2 },
            { id: 'opt-27', content: 'abstract', isCorrect: false, orderIndex: 3 },
            { id: 'opt-28', content: 'const', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q2-3',
          questionText: 'Độ phức tạp trung bình khi tìm kiếm phần tử theo key trong HashMap là gì?',
          explanation: 'HashMap có thời gian tra cứu trung bình là O(1) nhờ bảng băm hash table.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 3,
          technology: 'Java',
          level: 'JUNIOR',
          options: [
            { id: 'opt-29', content: 'O(1)', isCorrect: true, orderIndex: 1 },
            { id: 'opt-30', content: 'O(n)', isCorrect: false, orderIndex: 2 },
            { id: 'opt-31', content: 'O(log n)', isCorrect: false, orderIndex: 3 },
            { id: 'opt-32', content: 'O(n^2)', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q2-4',
          questionText: 'Điểm khác biệt chính giữa String, StringBuilder và StringBuffer là gì?',
          explanation: 'String là immutable; StringBuilder mutable không thread-safe (nhanh hơn); StringBuffer mutable và thread-safe.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 4,
          technology: 'Java',
          level: 'JUNIOR',
          options: [
            { id: 'opt-33', content: 'StringBuilder không thread-safe trong khi StringBuffer thread-safe', isCorrect: true, orderIndex: 1 },
            { id: 'opt-34', content: 'String có thể thay đổi nội dung trực tiếp', isCorrect: false, orderIndex: 2 },
            { id: 'opt-35', content: 'StringBuilder chậm hơn StringBuffer', isCorrect: false, orderIndex: 3 },
            { id: 'opt-36', content: 'Cả 3 đều immutable', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q2-5',
          questionText: 'Annotation nào trong Spring Boot đánh dấu một REST Controller?',
          explanation: '@RestController là sự kết hợp giữa @Controller và @ResponseBody.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 5,
          technology: 'Java',
          level: 'JUNIOR',
          options: [
            { id: 'opt-37', content: '@RestController', isCorrect: true, orderIndex: 1 },
            { id: 'opt-38', content: '@Component', isCorrect: false, orderIndex: 2 },
            { id: 'opt-39', content: '@Service', isCorrect: false, orderIndex: 3 },
            { id: 'opt-40', content: '@Repository', isCorrect: false, orderIndex: 4 },
          ],
        },
      ],
    },
    {
      id: 'qset-3',
      title: 'React Hooks, State & Component Lifecycle Exam',
      topic: 'React',
      level: 'FRESHER',
      targetPosition: 'FRONTEND_DEVELOPER',
      durationMinutes: 20,
      passingScore: 70,
      totalQuestions: 4,
      total: 4,
      questionsCount: 4,
      isActive: true,
      createdAt: new Date(Date.now() - 172800000).toISOString(),
      questions: [
        {
          id: 'q3-1',
          questionText: 'Hook nào dùng để thực hiện side effects trong React functional component?',
          explanation: 'useEffect xử lý side effects như fetching data, subscriptions, manual DOM mutations.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 1,
          technology: 'React',
          level: 'FRESHER',
          options: [
            { id: 'opt-41', content: 'useEffect', isCorrect: true, orderIndex: 1 },
            { id: 'opt-42', content: 'useState', isCorrect: false, orderIndex: 2 },
            { id: 'opt-43', content: 'useMemo', isCorrect: false, orderIndex: 3 },
            { id: 'opt-44', content: 'useRef', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q3-2',
          questionText: 'Dependency array rỗng `[]` trong `useEffect` có ý nghĩa gì?',
          explanation: 'Effect chỉ chạy đúng 1 lần duy nhất sau lần render đầu tiên (tương đương componentDidMount).',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 2,
          technology: 'React',
          level: 'FRESHER',
          options: [
            { id: 'opt-45', content: 'Chỉ chạy 1 lần khi component mount', isCorrect: true, orderIndex: 1 },
            { id: 'opt-46', content: 'Chạy lại sau mỗi lần render', isCorrect: false, orderIndex: 2 },
            { id: 'opt-47', content: 'Không bao giờ chạy', isCorrect: false, orderIndex: 3 },
            { id: 'opt-48', content: 'Chạy khi có state thay đổi bất kỳ', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q3-3',
          questionText: 'useMemo khác với useCallback ở điểm nào?',
          explanation: 'useMemo memoize giá trị tính toán được (cached result), useCallback memoize bản thân định nghĩa hàm (cached function instance).',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 3,
          technology: 'React',
          level: 'FRESHER',
          options: [
            { id: 'opt-49', content: 'useMemo trả về kết quả đã ghi nhớ, useCallback trả về hàm đã ghi nhớ', isCorrect: true, orderIndex: 1 },
            { id: 'opt-50', content: 'useCallback chỉ dùng cho class component', isCorrect: false, orderIndex: 2 },
            { id: 'opt-51', content: 'useMemo chỉ dùng cho số nguyên', isCorrect: false, orderIndex: 3 },
            { id: 'opt-52', content: 'Cả hai giống nhau hoàn toàn', isCorrect: false, orderIndex: 4 },
          ],
        },
        {
          id: 'q3-4',
          questionText: 'Quy tắc nào sau đây là BẮT BUỘC khi sử dụng React Hooks?',
          explanation: 'Chỉ gọi Hooks ở top level của functional component hoặc custom hook, không gọi trong vòng lặp hay điều kiện if.',
          questionType: 'SINGLE_CHOICE',
          orderIndex: 4,
          technology: 'React',
          level: 'FRESHER',
          options: [
            { id: 'opt-53', content: 'Chỉ gọi Hook ở top-level của functional component', isCorrect: true, orderIndex: 1 },
            { id: 'opt-54', content: 'Có thể gọi Hook bên trong câu lệnh if-else', isCorrect: false, orderIndex: 2 },
            { id: 'opt-55', content: 'Có thể gọi Hook trong vòng lặp for/while', isCorrect: false, orderIndex: 3 },
            { id: 'opt-56', content: 'Có thể gọi Hook trong hàm thông thường', isCorrect: false, orderIndex: 4 },
          ],
        },
      ],
    },
  ];
  saveLocalQuizSets(defaultSets);
  return defaultSets;
};

const saveLocalQuizSets = (sets: QuizSetItem[]) => {
  try {
    localStorage.setItem(LOCAL_QUIZ_SETS_KEY, JSON.stringify(sets));
  } catch (e) {
    console.error('Error saving local quiz sets:', e);
  }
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

  // Individual Flashcards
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

  // ==========================================
  // Quiz Sets (Quản lý theo Bộ đề thi - Cả bài)
  // ==========================================
  async getQuizSets(params?: {
    page?: number;
    size?: number;
    search?: string;
    topic?: string;
    position?: string;
    level?: string;
  }): Promise<ApiResponse<PageResponse<QuizSetItem>>> {
    try {
      const res = await apiClient.get<ApiResponse<PageResponse<QuizSetItem>>>('/admin/learning/quiz-sets', { params });
      if (res?.data?.data) return res.data;
    } catch (err) {
      // Fallback seamlessly to cached local storage
    }

    const all = getLocalQuizSets();
    let filtered = [...all];

    if (params?.search?.trim()) {
      const q = params.search.toLowerCase().trim();
      filtered = filtered.filter(
        (s) => s.title.toLowerCase().includes(q) || s.topic.toLowerCase().includes(q)
      );
    }
    if (params?.topic && params.topic !== 'ALL') {
      filtered = filtered.filter((s) => s.topic.toLowerCase() === params.topic?.toLowerCase());
    }
    if (params?.position && params.position !== 'ALL') {
      filtered = filtered.filter(
        (s) => s.targetPosition?.toLowerCase() === params.position?.toLowerCase()
      );
    }
    if (params?.level && params.level !== 'ALL') {
      filtered = filtered.filter((s) => s.level?.toLowerCase() === params.level?.toLowerCase());
    }

    const page = params?.page || 0;
    const size = params?.size || 6;
    const start = page * size;
    const pageContent = filtered.slice(start, start + size);

    return {
      success: true,
      status: 200,
      message: 'OK',
      timestamp: new Date().toISOString(),
      data: {
        content: pageContent,
        items: pageContent,
        page,
        size,
        totalElements: filtered.length,
        totalPages: Math.ceil(filtered.length / size) || 1,
      },
    };
  },

  async getQuizSetDetail(id: string): Promise<ApiResponse<QuizSetItem>> {
    try {
      const res = await apiClient.get<ApiResponse<QuizSetItem>>(`/admin/learning/quiz-sets/${id}`);
      if (res?.data?.data) return res.data;
    } catch (err) {
      // Fallback to local
    }
    const all = getLocalQuizSets();
    const found = all.find((s) => s.id === id);
    if (!found) {
      throw new Error('Không tìm thấy bộ đề thi');
    }
    return {
      success: true,
      status: 200,
      message: 'OK',
      timestamp: new Date().toISOString(),
      data: found,
    };
  },

  async createQuizSet(payload: {
    title: string;
    topic: string;
    level?: string;
    targetPosition?: string;
    durationMinutes: number;
    passingScore?: number;
    questions: QuizQuestionDetailItem[];
  }): Promise<ApiResponse<QuizSetItem>> {
    try {
      const res = await apiClient.post<ApiResponse<QuizSetItem>>('/admin/learning/quiz-sets', payload);
      if (res?.data?.data) return res.data;
    } catch (err) {
      // Fallback
    }

    const all = getLocalQuizSets();
    const newSet: QuizSetItem = {
      id: 'qset-' + Date.now(),
      title: payload.title,
      topic: payload.topic,
      level: payload.level || 'INTERN',
      targetPosition: payload.targetPosition || 'FRONTEND_DEVELOPER',
      durationMinutes: payload.durationMinutes || 20,
      passingScore: payload.passingScore || 70,
      totalQuestions: payload.questions?.length || 0,
      total: payload.questions?.length || 0,
      questionsCount: payload.questions?.length || 0,
      isActive: true,
      createdAt: new Date().toISOString(),
      questions: (payload.questions || []).map((q, idx) => ({
        ...q,
        id: q.id || 'q-' + Date.now() + '-' + idx,
        orderIndex: idx + 1,
      })),
    };
    all.unshift(newSet);
    saveLocalQuizSets(all);

    return {
      success: true,
      status: 201,
      message: 'Tạo bộ đề thi thành công',
      timestamp: new Date().toISOString(),
      data: newSet,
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
      questions: QuizQuestionDetailItem[];
    }
  ): Promise<ApiResponse<QuizSetItem>> {
    try {
      const res = await apiClient.put<ApiResponse<QuizSetItem>>(`/admin/learning/quiz-sets/${id}`, payload);
      if (res?.data?.data) return res.data;
    } catch (err) {
      // Fallback
    }

    const all = getLocalQuizSets();
    const index = all.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new Error('Không tìm thấy bộ đề cần cập nhật');
    }

    const updatedSet: QuizSetItem = {
      ...all[index],
      title: payload.title,
      topic: payload.topic,
      level: payload.level || all[index].level,
      targetPosition: payload.targetPosition || all[index].targetPosition,
      durationMinutes: payload.durationMinutes || all[index].durationMinutes,
      passingScore: payload.passingScore || all[index].passingScore,
      totalQuestions: payload.questions?.length || 0,
      total: payload.questions?.length || 0,
      questionsCount: payload.questions?.length || 0,
      updatedAt: new Date().toISOString(),
      questions: (payload.questions || []).map((q, idx) => ({
        ...q,
        id: q.id || 'q-' + Date.now() + '-' + idx,
        orderIndex: idx + 1,
      })),
    };

    all[index] = updatedSet;
    saveLocalQuizSets(all);

    return {
      success: true,
      status: 200,
      message: 'Cập nhật bộ đề thi thành công',
      timestamp: new Date().toISOString(),
      data: updatedSet,
    };
  },

  async deleteQuizSet(id: string): Promise<ApiResponse<void>> {
    try {
      const res = await apiClient.delete<ApiResponse<void>>(`/admin/learning/quiz-sets/${id}`);
      if (res?.data) return res.data;
    } catch (err) {
      // Fallback
    }

    const all = getLocalQuizSets();
    const filtered = all.filter((s) => s.id !== id);
    saveLocalQuizSets(filtered);

    return {
      success: true,
      status: 200,
      message: 'Xóa bộ đề thi thành công',
      timestamp: new Date().toISOString(),
      data: undefined as any,
    };
  },

  // ==========================================
  // Individual Quiz Questions (Kho câu hỏi lẻ)
  // ==========================================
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
  },
};

