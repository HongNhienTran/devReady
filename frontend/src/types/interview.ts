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

export interface StartInterviewRequest {
  cvId?: string;
  position: string;
  level: string;
  topic?: string;
  mode?: InterviewMode;
  type?: InterviewType;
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

export interface InterviewAnswer {
  id: string;
  questionId: string;
  transcriptText: string;
  audioUrl?: string;
  durationSeconds: number;
  score?: number;
  feedback?: string;
  suggestedAnswer?: string;
  answeredAt: string;
}

export interface InterviewQuestion {
  id: string;
  sessionId: string;
  content: string;
  questionType: QuestionType;
  category?: string;
  orderIndex: number;
  isFollowUp: boolean;
  parentQuestionId?: string;
  expectedKeywords?: string;
  sampleAnswer?: string;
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
  recommendation: HireRecommendation;
  strengths: string[];
  weaknesses: string[];
  overallSummary: string;
  starBreakdown: string[];
  actionPlan: string[];
  evaluatedAt: string;
}

export interface InterviewStreamEvent {
  type: string;
  data: any;
  timestamp: string;
}
