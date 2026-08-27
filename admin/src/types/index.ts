export type Role = 'CANDIDATE' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED';
export type AuthProvider = 'EMAIL' | 'GOOGLE';
export type InterviewType = 'TEXT' | 'VIDEO_CALL' | 'TEXT_CHAT';
export type InterviewStatus = 'CREATED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export type Career =
  | 'SOFTWARE_ENGINEERING'
  | 'DATA_AI'
  | 'CLOUD_DEVOPS'
  | 'CYBER_SECURITY'
  | 'SECURITY'
  | 'QA_QC'
  | 'PRODUCT_MANAGEMENT';

export type Position =
  | 'FRONTEND_DEVELOPER'
  | 'BACKEND_DEVELOPER'
  | 'FULLSTACK_DEVELOPER'
  | 'MOBILE_DEVELOPER'
  | 'DEVOPS_ENGINEER'
  | 'DATA_ENGINEER'
  | 'AI_ENGINEER'
  | 'QA_AUTOMATION';

export type CandidateLevel = 'INTERN' | 'FRESHER' | 'JUNIOR' | 'MIDDLE' | 'SENIOR';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  status: AccountStatus;
  role: Role;
  avatar?: string;
  createdAt: string;
}

export interface CandidateItem {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  status: AccountStatus;
  careerGoal?: Career;
  positionGoal?: Position;
  education?: string;
  experience?: string;
  totalInterviews: number;
  totalCvEvaluations: number;
  createdAt: string;
}

export interface AdminInterviewSession {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  position: string;
  targetLevel: string;
  interviewType: InterviewType;
  status: InterviewStatus;
  totalQuestions: number;
  answeredQuestions: number;
  overallScore?: number;
  durationSeconds?: number;
  aiFeedbackSummary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface FlashcardItem {
  id: string;
  technology: string;
  category: string;
  level: CandidateLevel;
  frontQuestion: string;
  backAnswer: string;
  tags: string[];
  createdAt: string;
}

export interface QuizQuestionItem {
  id: string;
  technology: string;
  level: CandidateLevel;
  questionText: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  createdAt: string;
}

export interface DashboardStats {
  totalUsers: number;
  totalCandidates: number;
  activeCandidatesToday: number;
  totalInterviews: number;
  completedInterviews: number;
  totalCvEvaluations: number;
  averageScore: number;
  roleDistribution: Record<string, number>;
  recentActivities: {
    id: string;
    type: 'INTERVIEW' | 'CV_EVALUATION' | 'USER_REGISTRATION';
    title: string;
    description: string;
    timestamp: string;
    userEmail: string;
  }[];
}

export interface ApiResponse<T> {
  success: boolean;
  status: number;
  message: string;
  data: T;
  timestamp: string;
}

export interface PageResponse<T> {
  items: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}
