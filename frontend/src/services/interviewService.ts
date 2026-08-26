import { apiClient } from '@/config/axiosClient';
import {
  ApiResponse,
  InterviewAnswer,
  InterviewReport,
  InterviewSession,
  InterviewStreamEvent,
  StartInterviewRequest,
  SubmitAnswerRequest,
  FinishInterviewRequest,
} from '@/types';

export const interviewService = {
  /**
   * Khởi tạo phiên phỏng vấn mới cùng AI Devie
   */
  startInterview: async (payload: StartInterviewRequest): Promise<InterviewSession> => {
    const res = await apiClient.post<ApiResponse<InterviewSession>>('/interviews/start', payload);
    return res.data.data;
  },

  /**
   * Lấy thông tin chi tiết và danh sách câu hỏi của một phiên phỏng vấn
   */
  getInterviewSession: async (sessionId: string): Promise<InterviewSession> => {
    const res = await apiClient.get<ApiResponse<InterviewSession>>(`/interviews/${sessionId}`);
    return res.data.data;
  },

  /**
   * Nộp câu trả lời của ứng viên
   */
  submitAnswer: async (sessionId: string, payload: SubmitAnswerRequest): Promise<InterviewAnswer> => {
    const res = await apiClient.post<ApiResponse<InterviewAnswer>>(`/interviews/${sessionId}/answer`, payload);
    return res.data.data;
  },

  /**
   * Kết thúc phiên phỏng vấn và tạo báo cáo STAR
   */
  finishInterview: async (sessionId: string, payload?: FinishInterviewRequest): Promise<InterviewReport> => {
    const res = await apiClient.post<ApiResponse<InterviewReport>>(`/interviews/${sessionId}/finish`, payload || {});
    return res.data.data;
  },

  /**
   * Lấy chi tiết báo cáo Scorecard của phiên phỏng vấn
   */
  getInterviewReport: async (sessionId: string): Promise<InterviewReport> => {
    const res = await apiClient.get<ApiResponse<InterviewReport>>(`/interviews/${sessionId}/report`);
    return res.data.data;
  },

  /**
   * Lấy lịch sử tất cả các phiên phỏng vấn của ứng viên
   */
  getCandidateInterviewHistory: async (): Promise<InterviewSession[]> => {
    const res = await apiClient.get<ApiResponse<InterviewSession[]>>('/interviews/history');
    return res.data.data;
  },

  /**
   * Đăng ký lắng nghe sự kiện luồng SSE từ backend
   */
  subscribeSessionStream: (
    sessionId: string,
    onEvent: (event: InterviewStreamEvent) => void,
    onError?: (err: any) => void
  ): (() => void) => {
    const baseURL = apiClient.defaults.baseURL || 'http://localhost:8080/api/v1';
    const token = localStorage.getItem('access_token');
    const url = `${baseURL}/interviews/${sessionId}/stream${token ? `?token=${encodeURIComponent(token)}` : ''}`;

    const eventSource = new EventSource(url);

    const eventNames = [
      'CONNECTED',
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
};
