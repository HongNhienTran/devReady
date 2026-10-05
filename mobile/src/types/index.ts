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
