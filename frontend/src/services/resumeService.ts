import { apiClient } from '@/config/axiosClient';
import { ApiResponse } from '@/types';

export interface CvItem {
  id: string;
  candidateId: string;
  fileName: string;
  fileUrl: string;
  fileType: string;
  fileSize: number;
  isDefault: boolean;
  uploadedAt: string;
  latestScore?: number;
}

export interface EvaluateCvPayload {
  targetPosition: string;
  targetLevel: string;
  targetTechStack?: string;
  jobDescriptionText?: string;
}

export interface CvAnalysisResult {
  id: string;
  cvId: string;
  overallScore: number;
  formatScore: number;
  skillsScore?: number | null;
  experienceScore: number;
  impactScore: number;
  matchLevel?: 'HIGH' | 'MEDIUM' | 'LOW' | string;
  hasJd?: boolean;
  suggestedJob?: string;
  cosineScore?: number;
  techMatchPercentage?: number;
  targetPosition: string;
  targetLevel: string;
  targetTechStack: string;
  jobDescription?: string;
  matchedSkills?: string[];
  missingSkills?: string[];
  matchedSoftSkills?: string[];
  missingSoftSkills?: string[];
  strengths: string[];
  weaknesses: string[];
  suggestions: string[];
  bulletPointRewrites?: string[];
  suggestedQuestions?: string[];
  analyzedAt: string;
}

export interface CvDataResult {
  id: string;
  cvId: string;
  extractedText: string;
  skills?: string;
  experience?: string;
  education?: string;
}

export const resumeService = {
  /**
   * Tải tệp CV (PDF/DOCX) lên hệ thống & MinIO Object Storage
   */
  async uploadResume(file: File): Promise<ApiResponse<CvItem>> {
    const formData = new FormData();
    formData.append('file', file);

    return apiClient.post('/resumes/upload', formData);
  },

  /**
   * Gửi yêu cầu phân tích và chấm điểm ATS cho một CV
   */
  async evaluateResume(cvId: string, payload: EvaluateCvPayload): Promise<ApiResponse<CvAnalysisResult>> {
    return apiClient.post(`/resumes/${cvId}/evaluate`, payload);
  },

  /**
   * Lấy danh sách toàn bộ CV của ứng viên
   */
  async getCandidateResumes(): Promise<ApiResponse<CvItem[]>> {
    return apiClient.get('/resumes');
  },

  /**
   * Xem nội dung text đã bóc tách từ CV
   */
  async getCvData(cvId: string): Promise<ApiResponse<CvDataResult>> {
    return apiClient.get(`/resumes/${cvId}/data`);
  },

  /**
   * Lấy lịch sử các lần chấm điểm ATS của một CV
   */
  async getCvAnalyses(cvId: string): Promise<ApiResponse<CvAnalysisResult[]>> {
    return apiClient.get(`/resumes/${cvId}/analyses`);
  },

  /**
   * Lấy toàn bộ lịch sử các lần chấm điểm ATS của ứng viên hiện tại
   */
  async getCandidateAnalysisHistory(): Promise<ApiResponse<CvAnalysisResult[]>> {
    return apiClient.get('/resumes/analyses/history');
  },

  /**
   * Đặt CV làm mặc định
   */
  async setDefaultCv(cvId: string): Promise<ApiResponse<CvItem>> {
    return apiClient.put(`/resumes/${cvId}/default`);
  },

  /**
   * Xóa CV
   */
  async deleteCv(cvId: string): Promise<ApiResponse<void>> {
    return apiClient.delete(`/resumes/${cvId}`);
  },

  /**
   * Lấy nội dung cấu trúc của CV để hiển thị trong Trình chỉnh sửa trực tiếp (Live CV Editor)
   */
  async getStructuredCv(cvId: string): Promise<ApiResponse<import('@/types/resumeEditor').CvStructuredContentDto>> {
    return apiClient.get(`/resumes/${cvId}/structured`);
  },

  /**
   * Cập nhật và lưu nội dung CV đã chỉnh sửa từ Trình chỉnh sửa trực tiếp
   */
  async updateStructuredCv(
    cvId: string,
    data: import('@/types/resumeEditor').CvStructuredContentDto
  ): Promise<ApiResponse<import('@/types/resumeEditor').CvStructuredContentDto>> {
    return apiClient.put(`/resumes/${cvId}/structured`, data);
  },

  /**
   * Chấm điểm lại CV trực tiếp sau khi chỉnh sửa hoặc áp dụng gợi ý của AI
   */
  async reEvaluateStructuredCv(
    cvId: string,
    request: import('@/types/resumeEditor').ReEvaluateCvRequest
  ): Promise<ApiResponse<CvAnalysisResult>> {
    return apiClient.post(`/resumes/${cvId}/re-evaluate`, request);
  },

  async optimizeBullet(payload: {
    bulletText: string;
    targetPosition?: string;
    jobDescription?: string;
  }): Promise<ApiResponse<{ optimizedText: string; explanation: string }>> {
    return apiClient.post('/resumes/optimize-bullet', payload, { timeout: 35000 });
  },
};
