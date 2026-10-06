export type Role = 'CANDIDATE' | 'RECRUITER' | 'ADMIN';
export type CandidateLevel = 'INTERN' | 'FRESHER' | 'JUNIOR' | 'MIDDLE' | 'SENIOR';

export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  role: Role;
  candidateLevel?: CandidateLevel;
  targetPosition?: string;
  isVerified?: boolean;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface LoginResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

// Flashcard types
export type FlashcardSetStatus = 'NEW' | 'IN_PROGRESS' | 'COMPLETED';

export interface FlashcardSet {
  id: string;
  title: string;
  topic?: string;
  targetPosition?: string;
  totalCards: number;
  masteredCards: number;
  difficultCards: number;
  level?: string;
  status?: FlashcardSetStatus;
  lastStudiedAt?: string | null;
  attemptId?: number | null;
  attemptStatus?: string | null;
  lastFlashcard?: FlashcardId | null;
  viewedFlashcardIds?: FlashcardId[];
  cards?: FlashcardItem[];
}

export type FlashcardId = string;

export interface FlashcardItem {
  id: FlashcardId;
  term: string;
  definition: string;
  difficult: boolean;
  sortOrder?: number | null;
}

export interface FlashcardStudySession extends FlashcardSet {
  cards: FlashcardItem[];
}

export interface FlashcardFilterOptions {
  technologies: string[];
  positions: string[];
}

// Daily Challenge types
export type ChallengeStatus = 'PENDING' | 'IN_PROGRESS' | 'COMPLETED';

export interface FlashcardChallengeItem {
  id: number;
  flashcardId: FlashcardId;
  term: string;
  definition: string;
  isDifficult: boolean;
  sortOrder?: number | null;
}

export interface FlashcardChallenge {
  id: FlashcardId;
  title: string;
  description?: string | null;
  status: ChallengeStatus;
  challengeDate: string;
  generatedAt: string;
  startedAt?: string | null;
  completedAt?: string | null;
  totalCards: number;
  reviewedCards: number;
  correctCards: number;
  items: FlashcardChallengeItem[];
  itemCount?: number;
}

// Learning Progress & Streak
export interface LearningProgress {
  id: string;
  candidateId: string;
  streakCount: number;
  longestStreak: number;
  totalCardsStudied: number;
  totalQuizzesTaken: number;
  dailyGoalCards: number;
  todayStudiedCards: number;
  lastStudiedAt?: string | null;
  updatedAt?: string | null;
}

// Study Session Summary
export interface StudySessionSummary {
  attemptId: number;
  totalStudied: number;
  masteredCount: number;
  difficultCount: number;
  streakCount: number;
  isStreakUpdated: boolean;
}

// Quiz types
export type QuizMode = 'PRACTICE' | 'EXAM';

export interface QuizOptionItem {
  id: number;
  content: string;
  isCorrect?: boolean;
  orderIndex: number;
  explanation?: string;
}

export interface QuizQuestionItem {
  id: number;
  content: string;
  codeSnippet?: string;
  shortAnswer?: string;
  referencesUrl?: string;
  explanation?: string;
  orderIndex: number;
  options: QuizOptionItem[];
}

export interface QuizItem {
  id: number;
  title: string;
  topic?: string;
  level?: string;
  targetPosition?: string;
  durationMinutes: number;
  totalQuestions: number;
  isActive?: boolean;
  createdAt: string;
  updatedAt?: string;
  questions?: QuizQuestionItem[];
}

export interface QuizPageResponse {
  content: QuizItem[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}

export interface SavedAnswerItem {
  questionId: number;
  selectedOptionId?: number;
  isMarkedForReview?: boolean;
  isCorrect?: boolean;
}

export interface QuizAttemptResponse {
  id: number;
  quizId: number;
  quizTitle: string;
  topic?: string;
  mode: QuizMode;
  durationMinutes: number;
  startedAt: string;
  status: string;
  currentQuestionIndex: number;
  totalQuestions: number;
  questions: QuizQuestionItem[];
  savedAnswers: SavedAnswerItem[];
}

export interface QuizAnswerRequest {
  questionId: number;
  selectedOptionId?: number;
  isMarkedForReview?: boolean;
  currentQuestionIndex?: number;
}

export interface SubmitQuizRequest {
  answers?: QuizAnswerRequest[];
  timeSpentSeconds?: number;
}

export interface QuestionReviewItem {
  questionId: number;
  content: string;
  codeSnippet?: string;
  shortAnswer?: string;
  referencesUrl?: string;
  explanation?: string;
  orderIndex: number;
  selectedOptionId?: number;
  correctOptionId?: number;
  isCorrect: boolean;
  isMarkedForReview: boolean;
  options: QuizOptionItem[];
}

export interface QuizResultResponse {
  attemptId: number;
  quizId: number;
  quizTitle: string;
  topic?: string;
  mode: QuizMode;
  score: number;
  totalQuestions: number;
  totalCorrect: number;
  timeSpentSeconds: number;
  startedAt: string;
  submittedAt: string;
  status: string;
  questionReviews: QuestionReviewItem[];
}

export interface QuizAttemptHistoryItem {
  id: number;
  quizId: number;
  quizTitle: string;
  topic?: string;
  mode: QuizMode;
  score?: number | null;
  totalQuestions: number;
  totalCorrect: number;
  durationMinutes?: number;
  timeSpentSeconds?: number;
  status: string;
  startedAt: string;
  submittedAt?: string | null;
}

export interface QuizFilterParams {
  targetPosition?: string;
  topic?: string;
  level?: string;
  search?: string;
  page?: number;
  size?: number;
}

