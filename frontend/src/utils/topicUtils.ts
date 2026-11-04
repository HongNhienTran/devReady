import { canonicalizeSkill } from './skillCategorizer';

export interface TopicOption {
  value: string;
  label: string;
}

export const TOPIC_OPTIONS: TopicOption[] = [
  { value: 'JavaScript', label: 'JavaScript' },
  { value: 'TypeScript', label: 'TypeScript' },
  { value: 'React', label: 'React' },
  { value: 'Java', label: 'Java' },
  { value: 'Spring', label: 'Spring / Spring Boot' },
  { value: 'Python', label: 'Python' },
  { value: 'DevOps', label: 'DevOps / Docker' },
  { value: 'SQL', label: 'SQL & Database' },
  { value: 'Architecture', label: 'Architecture' },
];

export const TECHNOLOGY_OPTIONS = TOPIC_OPTIONS;

export const DEFAULT_TECH_OPTIONS: string[] = [
  'JavaScript',
  'TypeScript',
  'React',
  'Java',
  'Spring Boot',
  'Python',
  'DevOps',
  'Docker',
  'SQL',
  'PostgreSQL',
  'MongoDB',
  'Node.js',
  'Git',
];

export function formatTopicToVietnamese(topic?: string): string {
  if (!topic || topic === 'ALL') return 'Tất cả công nghệ';
  const found = TOPIC_OPTIONS.find((t) => t.value.toLowerCase() === topic.toLowerCase());
  if (found) return found.label;
  return canonicalizeSkill(topic).name;
}

