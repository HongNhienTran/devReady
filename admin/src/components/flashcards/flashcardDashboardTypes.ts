import { FlashcardSetItem } from '@/types';

export const UNASSIGNED_TOPIC_KEY = '__UNASSIGNED__';

export interface FlashcardDisplayCard {
  id: string;
  setId?: string;
  setTitle: string;
  topicName: string;
  targetPosition: string;
  term: string;
  definition: string;
  sortOrder: number;
}

export interface FlashcardTopicGroup {
  key: string;
  name: string;
  isUnassigned?: boolean;
  sets: FlashcardSetItem[];
  totalCards: number;
  totalAttempts: number;
  positions: string[];
}
