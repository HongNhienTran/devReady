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

export type CandidateLevel = 'INTERN' | 'FRESHER' | 'ALL';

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
  positionGoal?: string;
  education?: string;
  experience?: string;
  totalInterviews: number;
  totalCvEvaluations: number;
  createdAt: string;
  reengagementSentAt?: string;
}

export interface CandidateDetailStats {
  totalInterviews: number;
  completedInterviews: number;
  avgInterviewScore: number | null;
  totalCvEvaluations: number;
  bestAtsScore: number | null;
  completedQuizzes: number;
  avgQuizScore: number | null;
  masteredFlashcards: number;
}

export interface CandidateDetailInterview {
  id: string;
  position: string;
  level: string;
  mode?: string;
  status: string;
  overallScore?: number | null;
  duration?: string;
  createdAt: string;
}

export interface CandidateDetailCv {
  id: string;
  originalFileName: string;
  targetRole?: string;
  matchScore?: number | null;
  missingKeywordsCount?: number;
  uploadedAt: string;
}

export interface CandidateDetailItem extends CandidateItem {
  address?: string | null;
  bio?: string | null;
  emailVerified?: boolean;
  stats?: CandidateDetailStats;
  interviews?: CandidateDetailInterview[];
  cvs?: CandidateDetailCv[];
}

export interface AdminSampleJd {
  id: string;
  title: string;
  position: Position | string;
  level: string;
  coreSkills: string[];
  bonusSkills: string[];
  content: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminSampleJdRequest {
  title: string;
  position: string;
  level: string;
  coreSkills: string[];
  bonusSkills: string[];
  content: string;
  isActive: boolean;
}

export type QuestionTargetLevel = 'INTERN' | 'FRESHER';
export type QuestionDifficultyLevel = 'BASIC' | 'INTERMEDIATE' | 'ADVANCED';

export interface AdminQuestionBankItem {
  id: string;
  externalId: string;
  question: string;
  answerDetail?: string;
  codeExamples?: string;
  category: string;
  tags?: string;
  targetPositions?: string;
  targetLevel?: QuestionTargetLevel | string;
  difficultyLevel?: QuestionDifficultyLevel | string;
  questionType?: string;
  moduleHint?: string;
  source?: string;
  hasDetail?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminQuestionBankRequest {
  externalId?: string;
  question: string;
  answerDetail?: string;
  codeExamples?: string;
  category: string;
  tags?: string;
  targetPositions?: string;
  targetLevel?: QuestionTargetLevel | string;
  difficultyLevel?: QuestionDifficultyLevel | string;
  questionType?: string;
  source?: string;
  /** Cột module_hint khi Import Excel */
  moduleHint?: string;
  /** Số dòng Excel (chỉ dùng khi Import hàng loạt để báo lỗi theo dòng) */
  rowNumber?: number;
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
    focusScore?: number;
    attireScore?: number;
    recommendation?: string;
    summary?: string;
  };
}

export interface AdminCvEvaluationItem {
  id: string;
  cvId: string;
  candidateId: string;
  candidateName: string;
  candidateEmail: string;
  fileName: string;
  fileUrl?: string;
  fileType?: string;
  fileSize?: number;

  // Scores
  score?: number;
  formatScore?: number;
  skillsScore?: number;
  experienceScore?: number;
  impactScore?: number;
  cosineScore?: number;
  techMatchPercentage?: number;

  // Target & analysis
  targetPosition?: string;
  targetLevel?: string;
  targetTechStack?: string;
  matchedSkills?: string;
  missingSkills?: string;
  matchLevel?: string;
  suggestedJob?: string;
  strengths?: string;
  weaknesses?: string;
  suggestions?: string;

  analyzedAt: string;
}

export interface AdminCvEvaluationDetail extends AdminCvEvaluationItem {
  candidatePhone?: string;
  candidateAvatar?: string;
  matchedSkillsList?: string[];
  missingSkillsList?: string[];
  bulletPointRewrites?: string;
  suggestedQuestions?: string;
}

export type FlashcardId = string;

export interface FlashcardCardItem {
  id?: FlashcardId;
  term: string;
  definition: string;
  sortOrder?: number;
}

export interface FlashcardSetItem {
  id: FlashcardId;
  title: string;
  topic: string;
  targetPosition: string;
  total: number;
  attemptCount?: number;
  cardsCount?: number;
  flashcards?: FlashcardCardItem[];
  cards?: FlashcardCardItem[];
}

export interface FlashcardItem {
  id: FlashcardId;
  setId?: FlashcardId;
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


export interface QuizOptionItem {
  id?: string;
  content: string;
  isCorrect: boolean;
  orderIndex?: number;
}

export interface QuizQuestionDetailItem {
  id?: string;
  quizId?: string;
  questionText: string;
  codeSnippet?: string;
  explanation?: string;
  questionType?: 'SINGLE_CHOICE' | 'MULTIPLE_CHOICE';
  orderIndex?: number;
  technology?: string;
  level?: string;
  options: QuizOptionItem[];
  answerSummary?: string;
  answerDetail?: string;
  targetPositions?: string;
  tags?: string[];
  createdAt?: string;
}

export interface QuizSetItem {
  id: string;
  title: string;
  topic: string;
  level?: string;
  targetPosition?: string;
  durationMinutes: number;
  passingScore?: number;
  totalQuestions?: number;
  total?: number;
  questionsCount?: number;
  isActive?: boolean;
  questions?: QuizQuestionDetailItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface QuizQuestionItem {
  id: string;
  quizId?: string;
  externalId?: string;
  technology: string;
  level?: string;
  questionText: string;
  codeSnippet?: string;
  answerSummary?: string;
  answerDetail?: string;
  targetPositions?: string;
  tags?: string[];
  options?: (string | QuizOptionItem)[];
  correctOptionIndex?: number;
  explanation?: string;
  createdAt?: string;
}

export interface PositionDistributionItem {
  position: string;
  count: number;
  percentage: number;
}

export interface ScoreTierItem {
  tierKey: string;
  label: string;
  range: string;
  count: number;
  percentage: number;
  color: string;
}

export interface CompetencyScoreItem {
  key: string;
  name: string;
  score: number;
  assessedCount: number;
}

export interface TrendDataPoint {
  label: string;
  date: string;
  interviews: number;
  cvs: number;
}

export interface DashboardStats {
  totalUsers: number;
  totalCandidates: number;
  activeCandidatesToday: number;
  totalInterviews: number;
  completedInterviews: number;
  inProgressInterviews: number;
  cancelledInterviews: number;
  interviewCompletionRate: number;
  totalCvEvaluations: number;
  totalUploadedCvs: number;
  averageScore: number;
  totalAssessedSessions: number;
  totalQuizQuestions?: number;
  totalFlashcardSets?: number;
  totalFlashcards?: number;
  positionDistribution?: PositionDistributionItem[];
  roleDistribution?: Record<string, number>;
  scoreDistribution?: ScoreTierItem[];
  competencyScores?: CompetencyScoreItem[];
  lowestCompetencyName?: string | null;
  lowestCompetencyScore?: number;
  trend7d?: TrendDataPoint[];
  trend30d?: TrendDataPoint[];
  trend90d?: TrendDataPoint[];
  initializedZombiesCount?: number;
  overdueInProgressCount?: number;
  totalZombieSessions?: number;
  zombieSessions?: ZombieSessionItem[];
  actionTodos?: ActionTodoItem[];
  todos?: ActionTodoItem[];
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

// ==============================================================================
// Zombie Sessions Management Types
// ==============================================================================

export interface ZombieSessionItem {
  id: string;
  candidateName: string;
  candidateEmail: string;
  position: string;
  level: string;
  status: string;
  interviewType?: string;
  stuckReason: string;
  createdAt: string;
  startedAt?: string;
  durationMinutes: number;
  stuckDurationMinutes: number;
}

// ==============================================================================
// Dashboard Action Center / Todos & Alerts Types
// ==============================================================================

export interface ActionTodoItem {
  id: string;
  severity: 'WARNING' | 'INFO' | 'DANGER' | 'CRITICAL';
  category: string;
  title: string;
  description: string;
  count: number;
  actionLabel?: string;
  actionUrl?: string;
}
