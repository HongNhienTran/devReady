export type Role = 'CANDIDATE' | 'ADMIN';
export type AccountStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED';
export type AuthProvider = 'EMAIL' | 'GOOGLE';
export type InterviewType = 'TEXT' | 'VIDEO_CALL' | 'TEXT_CHAT';
export type InterviewStatus = 'INITIALIZED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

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

export type CandidateLevel = 'INTERN' | 'FRESHER' | 'JUNIOR' | 'MIDDLE' | 'SENIOR' | 'ALL';

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  status: AccountStatus;
  role: Role;
  avatar?: string;
  createdAt?: string;
}

export interface CandidateItem {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatar?: string;
  status: AccountStatus;
  careerGoal?: string;
  positionGoal?: string;
  education?: string;
  experience?: string;
  totalInterviews: number;
  totalCvEvaluations: number;
  createdAt: string;
}

export interface CandidateDetailItem extends CandidateItem {
  interviews?: {
    id: string;
    position: string;
    level: string;
    status: string;
    overallScore?: number;
    createdAt: string;
  }[];
  cvs?: {
    id: string;
    originalFileName: string;
    matchScore?: number;
    uploadedAt: string;
  }[];
}

export interface AdminInterviewSession {
  id: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  position: string;
  targetLevel: string;
  interviewType: string;
  status: string;
  totalQuestions: number;
  answeredQuestions: number;
  overallScore?: number;
  durationSeconds?: number;
  aiFeedbackSummary?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminInterviewDetail extends AdminInterviewSession {
  startedAt?: string;
  endedAt?: string;
  questions?: {
    id: string;
    orderIndex: number;
    stage: string;
    content: string;
    answer?: string;
    score?: number;
    feedback?: string;
  }[];
  evaluation?: {
    overallScore?: number;
    technicalScore?: number;
    problemSolvingScore?: number;
    communicationScore?: number;
    confidenceScore?: number;
    focusScore?: number;
    attireScore?: number;
    recommendation?: string;
    summary?: string;
  };
}

export interface FlashcardCardItem {
  id?: string;
  term: string;
  definition: string;
  sortOrder?: number;
}

export interface FlashcardSetItem {
  id: string;
  title: string;
  topic: string;
  targetPosition: string;
  total: number;
  cardsCount?: number;
  flashcards?: FlashcardCardItem[];
  cards?: FlashcardCardItem[];
}

export interface FlashcardItem {
  id: string;
  setId?: string;
  setTitle?: string;
  technology?: string;
  tech?: string;
  level?: string;
  targetPosition?: string;
  frontQuestion?: string;
  backAnswer?: string;
  term?: string;
  definition?: string;
  codeExample?: string;
  sortOrder?: number;
  createdAt?: string;
}


export interface QuizQuestionItem {
  id: string;
  externalId?: string;
  technology: string;
  level?: string;
  questionText: string;
  answerSummary?: string;
  answerDetail?: string;
  codeExamples?: string;
  targetPositions?: string;
  tags?: string[];
  options?: string[];
  correctOptionIndex?: number;
  explanation?: string;
  createdAt?: string;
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
  content?: T[];
  items?: T[];
  number?: number;
  page?: number;
  size?: number;
  totalElements: number;
  totalPages: number;
  first?: boolean;
  last?: boolean;
  hasNext?: boolean;
  hasPrevious?: boolean;
}
