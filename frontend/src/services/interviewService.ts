import { apiClient } from '@/config/axiosClient';
import {
  InterviewAnswer,
  InterviewReport,
  InterviewSession,
  InterviewStreamEvent,
  InterviewProgressionAnalytics,
  StartInterviewRequest,
  SubmitAnswerRequest,
  FinishInterviewRequest,
  StarRewriteData,
  SampleJd,
} from '@/types';
import { RoadmapPhase } from './candidateService';

export interface InterviewRoadmapResponse {
  sessionId: string;
  position: string;
  level: string;
  overallScore: number;
  estimatedWeeks: number;
  summary: string;
  prioritySkills: string[];
  phases: RoadmapPhase[];
}

export const interviewService = {
  /**
   * Lấy danh sách JD mẫu đang hoạt động từ Database
   */
  getSampleJds: async (params?: { position?: string; level?: string }): Promise<SampleJd[]> => {
    const res: any = await apiClient.get('/interviews/sample-jds', { params });
    const result = res?.data ?? res;
    return Array.isArray(result) ? result : [];
  },

  /**
   * Khởi tạo phiên phỏng vấn mới cùng AI Devie
   */
  startInterview: async (payload: StartInterviewRequest): Promise<InterviewSession> => {
    const res: any = await apiClient.post('/interviews/start', payload, { timeout: 180000 });
    return res?.data ?? res;
  },

  /**
   * Phỏng vấn lại một phiên cũ với đúng bộ câu hỏi; kết quả lưu thành phiên mới
   */
  replayInterviewSession: async (sessionId: string): Promise<InterviewSession> => {
    const res: any = await apiClient.post(`/interviews/${sessionId}/replay`);
    return res?.data ?? res;
  },

  /**
   * Lấy thông tin chi tiết và danh sách câu hỏi của một phiên phỏng vấn
   */
  getInterviewSession: async (sessionId: string): Promise<InterviewSession> => {
    const res: any = await apiClient.get(`/interviews/${sessionId}`);
    return res?.data ?? res;
  },

  /**
   * Nộp câu trả lời của ứng viên
   */
  submitAnswer: async (sessionId: string, payload: SubmitAnswerRequest): Promise<InterviewAnswer> => {
    const res: any = await apiClient.post(`/interviews/${sessionId}/answer`, payload, { timeout: 180000 });
    return res?.data ?? res;
  },

  /**
   * Tiếp nhận kết thúc lượt nói đàm thoại (VAD im lặng 8-10s hoặc nút bấm)
   */
  finishTurn: async (sessionId: string, payload: SubmitAnswerRequest): Promise<InterviewAnswer> => {
    const res: any = await apiClient.post(`/interviews/${sessionId}/turns/finish`, payload, { timeout: 180000 });
    return res?.data ?? res;
  },

  /**
   * Kết thúc phiên phỏng vấn và tạo báo cáo STAR
   */
  finishInterview: async (sessionId: string, payload?: FinishInterviewRequest): Promise<InterviewReport> => {
    const res: any = await apiClient.post(`/interviews/${sessionId}/finish`, payload || {}, { timeout: 180000 });
    return res?.data ?? res;
  },

  /**
   * Hủy phiên phỏng vấn đang dở: không lưu điểm, không tạo báo cáo
   */
  cancelInterview: async (sessionId: string): Promise<void> => {
    await apiClient.post(`/interviews/${sessionId}/cancel`);
  },

  /**
   * Lấy chi tiết báo cáo Scorecard của phiên phỏng vấn
   */
  getInterviewReport: async (sessionId: string): Promise<InterviewReport> => {
    const res: any = await apiClient.get(`/interviews/${sessionId}/report`);
    return res?.data ?? res;
  },

  /**
   * Lấy lịch sử tất cả các phiên phỏng vấn của ứng viên
   */
  getCandidateInterviewHistory: async (): Promise<InterviewSession[]> => {
    const res: any = await apiClient.get('/interviews/history');
    const result = res?.data ?? res;
    return Array.isArray(result) ? result : [];
  },

  /**
   * Đăng ký lắng nghe sự kiện luồng SSE từ backend
   */
  subscribeSessionStream: (
    sessionId: string,
    onEvent: (event: InterviewStreamEvent) => void,
    onError?: (err: any) => void
  ): (() => void) => {
    const baseURL = apiClient.defaults.baseURL || '/api/v1';
    const token = localStorage.getItem('access_token');
    const url = `${baseURL}/interviews/${sessionId}/stream${token ? `?token=${encodeURIComponent(token)}` : ''}`;

    const eventSource = new EventSource(url);

    const eventNames = [
      'CONNECTED',
      'TRANSITION_START',
      'QUESTION_READY',
      'QUESTION_READY_CHUNK',
      'QUESTION_READY_END',
      'FOLLOW_UP_QUESTION',
      'FOLLOW_UP_QUESTION_CHUNK',
      'FOLLOW_UP_QUESTION_END',
      'STAGE_CHANGED',
      'EVALUATION_DONE',
      'SESSION_FINISHED',
      'ERROR',
    ];

    eventNames.forEach((name) => {
      eventSource.addEventListener(name, (event: MessageEvent) => {
        try {
          const parsed = JSON.parse(event.data) as InterviewStreamEvent;
          onEvent(parsed);
        } catch {
          onEvent({
            type: name,
            data: event.data,
            timestamp: new Date().toISOString(),
          });
        }
      });
    });

    eventSource.onmessage = (event: MessageEvent) => {
      try {
        const parsed = JSON.parse(event.data) as InterviewStreamEvent;
        onEvent(parsed);
      } catch {
        onEvent({
          type: 'MESSAGE',
          data: event.data,
          timestamp: new Date().toISOString(),
        });
      }
    };

    eventSource.onerror = (err) => {
      if (onError) onError(err);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  },

  /**
   * Lấy dữ liệu phân tích sự phát triển qua các lần phỏng vấn lọc theo vị trí
   */
  getProgressionAnalytics: async (position?: string): Promise<InterviewProgressionAnalytics> => {
    const params = position && position !== 'ALL' ? { position } : {};
    const res: any = await apiClient.get('/interviews/analytics/progression', { params });
    return res?.data ?? res;
  },

  /**
   * Gọi API tổng hợp giọng đọc AI chất lượng cao (Microsoft Neural Edge-TTS), stream trực tiếp dạng audio/mpeg qua RAM
   */
  getTtsAudioStream: async (text: string, voice?: string, rate?: string, pitch?: string): Promise<Blob> => {
    const res = await apiClient.post(
      '/interviews/tts',
      { text, voice, rate, pitch },
      { responseType: 'blob', timeout: 30000 }
    );
    return res as unknown as Blob;
  },

  generateQuestionHint: async (
    sessionId: string,
    questionId: string
  ): Promise<{ keyPoints: string[]; approachTip: string }> => {
    const res: any = await apiClient.post(
      `/interviews/${sessionId}/questions/${questionId}/hint`,
      {},
      { timeout: 30000 }
    );
    return res?.data ?? res;
  },

  rewriteAnswerWithStar: async (
    sessionId: string,
    questionId: string
  ): Promise<StarRewriteData> => {
    const res: any = await apiClient.post(
      `/interviews/${sessionId}/questions/${questionId}/rewrite-star`,
      {},
      { timeout: 45000 }
    );
    return res?.data ?? res;
  },

  generateInterviewRoadmap: async (sessionId: string): Promise<InterviewRoadmapResponse> => {
    const res: any = await apiClient.post(
      `/interviews/${sessionId}/roadmap`,
      {},
      { timeout: 45000 }
    );
    return res?.data ?? res;
  },

  getQuickDrillConfig: async (): Promise<{
    position: string;
    level: string;
    cvId?: string | null;
    focusAreas: string[];
    synthesizedJd: string;
  }> => {
    const res: any = await apiClient.get('/interviews/quick-drill/config');
    return res?.data ?? res;
  },
};
