export type Role = 'CANDIDATE' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED';
export type AuthProvider = 'EMAIL' | 'GOOGLE';
export type CVFileType = 'PDF' | 'DOCX';
export type InterviewType = 'TEXT' | 'VIDEO_CALL';
export type InterviewStatus = 'CREATED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type AttemptStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
export type ChallengeStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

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

export interface User {
  id: string;
  email: string;
  fullName: string;
  status: AccountStatus;
  role: Role;
  createdAt: string;
  updatedAt: string;
  avatar?: string;
  /** false với tài khoản Google chưa đặt mật khẩu; undefined coi như đã có */
  hasPassword?: boolean;
}

export interface Candidate {
  id: string;
  phone?: string;
  avatar?: string;
  positionGoal?: Position;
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
  isFirst: boolean;
  isLast: boolean;
}

export type CandidateLevel = 'INTERN' | 'FRESHER';

export interface InterviewSessionItem {
  id: string;
  position: string;
  level: CandidateLevel;
  type: InterviewType;
  score?: number;
  date: string;
  status: InterviewStatus;
}

export interface CvAnalysisItem {
  id: string;
  fileName: string;
  position: string;
  level: CandidateLevel;
  score: number;
  date: string;
  strengths?: string[];
  weaknesses?: string[];
  suggestions?: string[];
}
export * from './interview';
export * from './profile';
