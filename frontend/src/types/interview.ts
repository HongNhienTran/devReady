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
  modules?: string[];
}

export interface SubmitAnswerRequest {
  questionId: string;
  answerText?: string;
  durationSeconds?: number;
  triggerType?: 'VAD_SILENCE' | 'MANUAL_CLICK';
  voice?: string;
  /** Bỏ qua câu hỏi: lưu là không trả lời (0 điểm), không chấm AI, không sinh follow-up */
  skipped?: boolean;
}

export interface FinishInterviewRequest {
  focusScore?: number;
  attireScore?: number;
}

export interface InterviewAnswer {
  id: string;
  questionId: string;
  transcriptText: string;
  durationSeconds: number;
  score?: number;
  feedback?: string;
  suggestedAnswer?: string;
  answeredAt: string;
  /** Ứng viên đã bấm "Bỏ qua" câu hỏi này */
  skipped?: boolean;
  transitionText?: string;
  transitionAudioUrl?: string;
  nextQuestion?: InterviewQuestion;
  nextQuestionAudioUrl?: string;
}

export interface InterviewQuestion {
  starApplicable?: boolean;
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
  unassessedCompetencies?: string;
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
  hireRatePercentage?: number;
  radarFirstSession?: Record<string, number>;
  radarLatestSession?: Record<string, number>;
  timeline: SessionTimelinePoint[];
  resolvedWeaknesses: string[];
  persistentStrengths: string[];
}


export interface StarRewriteData {
  improvedAnswer: string;
  situation: string;
  task: string;
  action: string;
  result: string;
  keyImprovements: string[];
  fallback: boolean;
  starApplicable: boolean;
  insufficientAnswer: boolean;
  removedUnverifiedNumbers: boolean;
  missingDetails?: string[];
}

export interface SampleJd {
  id: string;
  title: string;
  position: string;
  level: string;
  coreSkills: string[];
  bonusSkills: string[];
  content: string;
  updatedAt?: string;
}
