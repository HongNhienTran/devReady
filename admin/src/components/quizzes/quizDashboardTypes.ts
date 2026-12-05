import { QuizQuestionItem, QuizSetItem } from '@/types';

export const UNASSIGNED_QUIZ_TOPIC_KEY = '__UNASSIGNED_QUIZ__';

export interface QuizDisplayOption {
  id?: string;
  content: string;
  isCorrect: boolean;
  orderIndex: number;
}

export interface QuizDisplayQuestion {
  id: string;
  quizId?: string;
  quizTitle: string;
  topicName: string;
  level: string;
  targetPosition: string;
  questionText: string;
  codeSnippet: string;
  answerSummary: string;
  options: QuizDisplayOption[];
  orderIndex: number;
  rawItem: QuizQuestionItem;
}

export interface QuizTopicGroup {
  key: string;
  name: string;
  isUnassigned?: boolean;
  sets: QuizSetItem[];
  totalQuestions: number;
  positions: string[];
}
