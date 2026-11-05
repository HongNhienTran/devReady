export interface LevelOption {
  value: string;
  label: string;
}

export const LEVEL_OPTIONS: LevelOption[] = [
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
  { value: 'JUNIOR', label: 'Junior' },
  { value: 'MIDDLE', label: 'Middle' },
  { value: 'SENIOR', label: 'Senior' },
  { value: 'BEGINNER', label: 'Cơ bản (Beginner)' },
  { value: 'INTERMEDIATE', label: 'Nâng cao (Intermediate)' },
];

export const LEVEL_FILTER_OPTIONS: LevelOption[] = [
  { value: 'ALL', label: 'Tất cả cấp bậc' },
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
  { value: 'JUNIOR', label: 'Junior' },
  { value: 'MIDDLE', label: 'Middle' },
  { value: 'SENIOR', label: 'Senior' },
  { value: 'BEGINNER', label: 'Cơ bản' },
  { value: 'INTERMEDIATE', label: 'Nâng cao' },
];

export const LEVEL_VI_MAP: Record<string, string> = {
  ALL: 'Tất cả cấp bậc',
  INTERN: 'Intern',
  FRESHER: 'Fresher',
  JUNIOR: 'Junior',
  MIDDLE: 'Middle',
  SENIOR: 'Senior',
  BEGINNER: 'Cơ bản',
  INTERMEDIATE: 'Nâng cao',
  ADVANCED: 'Nâng cao',
};

export function formatLevelToVietnamese(level?: string): string {
  if (!level || level === 'ALL') return 'Mọi cấp độ';
  const clean = level.trim().toUpperCase();
  return LEVEL_VI_MAP[clean] || level;
}

