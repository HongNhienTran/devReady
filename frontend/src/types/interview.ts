export type InterviewMode = 'VIDEO_CALL' | 'TEXT_CHAT';
export type InterviewType = 'FULL' | 'TECHNICAL' | 'BEHAVIORAL';
export type InterviewStatus = 'INITIALIZED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type InterviewStage =
  | 'GREETING'
  | 'WARM_UP'
  | 'TECHNICAL_CORE'
  | 'FOLLOW_UP_DEEP_DIVE'
  | 'SYSTEM_SCENARIO'
  | 'BEHAVIORAL_STAR'
  | 'WRAP_UP'
  | 'COMPLETED';

export type QuestionType = 'WARM_UP' | 'TECHNICAL' | 'SITUATIONAL' | 'BEHAVIORAL' | 'FOLLOW_UP';
export type HireRecommendation = 'STRONG_HIRE' | 'HIRE' | 'TRAIN_MORE' | 'NO_HIRE';

export type InterviewModuleType =
  | 'FUNDAMENTALS'
  | 'PROBLEM_SOLVING'
  | 'CODE_READING'
  | 'DEBUGGING'
  | 'CODING'
  | 'TESTING'
  | 'PROJECT_EXPERIENCE'
  | 'LEARNING_OWNERSHIP';

export interface StartInterviewRequest {
  cvId?: string;
  position: string;
  level: string;
  topic?: string;
  mode?: InterviewMode;
  type?: InterviewType;
  durationMinutes?: number;
  includeCoding?: boolean;
  modules?: string[];
}

export interface SubmitAnswerRequest {
  questionId: string;
  answerText?: string;
  audioUrl?: string;
  durationSeconds?: number;
}

export interface FinishInterviewRequest {
  focusScore?: number;
  attireScore?: number;
}

export interface RecommendedResource {
  resourceType: 'QUIZ' | 'FLASHCARD' | string;
  resourceId?: string;
  title: string;
  topic?: string;
  targetUrl: string;
  matchedWeakness?: string;
}

export interface InterviewAnswer {
  id: string;
  questionId: string;
  transcriptText: string;
  audioUrl?: string;
  durationSeconds: number;
  score?: number;
  feedback?: string;
  suggestedAnswer?: string;
  polishedAnswer?: string;
  keyImprovements?: string;
  answeredAt: string;
}

export interface InterviewQuestion {
  id: string;
  sessionId: string;
  content: string;
  questionType: QuestionType;
  module?: InterviewModuleType | string;
  category?: string;
  orderIndex: number;
  isFollowUp: boolean;
  parentQuestionId?: string;
  expectedKeywords?: string;
  sampleAnswer?: string;
  rubric1To5?: string;
  estimatedDurationMinutes?: number;
  answer?: InterviewAnswer;
  createdAt: string;
}

export interface InterviewSession {
  id: string;
  candidateId: string;
  cvId?: string;
  mode: InterviewMode;
  type: InterviewType;
  status: InterviewStatus;
  position: string;
  level: string;
  topic?: string;
  durationMinutes?: number;
  modules?: string;
  unassessedCompetencies?: string;
  currentStage: InterviewStage;
  currentStageTitle?: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  progressPercentage: number;
  overallScore?: number;
  startedAt?: string;
  endedAt?: string;
  createdAt: string;
  questions: InterviewQuestion[];
}

export interface InterviewReport {
  id: string;
  sessionId: string;
  overallScore: number;
  technicalScore: number;
  problemSolvingScore: number;
  communicationScore: number;
  confidenceScore: number;
  focusScore: number;
  attireScore: number;
  cvScore?: number;
  cvMatchDetails?: string;
  cvId?: string;
  cvAnalysisId?: string;
  recommendation: HireRecommendation;
  strengths: string[];
  weaknesses: string[];
  overallSummary: string;
  starBreakdown: string[];
  actionPlan: string[];
  unassessedCompetencies?: string;
  recommendedResources?: RecommendedResource[];
  technicalDetails?: string[];
  technicalTip?: string;
  problemSolvingDetails?: string[];
  problemSolvingTip?: string;
  communicationDetails?: string[];
  communicationTip?: string;
  focusDetails?: string[];
  focusTip?: string;
  attireDetails?: string[];
  attireTip?: string;
  evaluatedAt: string;
}

export interface InterviewStreamEvent {
  type: string;
  data: any;
  timestamp: string;
}

export interface SessionTimelinePoint {
  sessionId: string;
  sessionIndex: number;
  position: string;
  level: string;
  mode: string;
  date: string;
  overallScore?: number;
  technicalScore?: number;
  problemSolvingScore?: number;
  communicationScore?: number;
  confidenceScore?: number;
  recommendation: string;
}

export interface InterviewProgressionAnalytics {
  selectedPosition: string;
  availablePositions: string[];
  totalSessions: number;
  averageScore?: number;
  highestScore?: number;
  latestScore?: number;
  firstScore?: number;
  growthPercentage?: number;
  hireRatePercentage?: number;
  radarFirstSession?: Record<string, number>;
  radarLatestSession?: Record<string, number>;
  timeline: SessionTimelinePoint[];
  resolvedWeaknesses: string[];
  persistentStrengths: string[];
}

