/**
 * Chuẩn hóa nhãn & màu badge cho trường `level` của Quiz.
 * Giá trị `level` trong DB là chuỗi tự do (hiện có BEGINNER / FRESHER / INTERMEDIATE),
 * nên mỗi giá trị được map riêng — không gộp INTERMEDIATE vào "Nâng cao".
 */

export const QUIZ_DEFAULT_DURATION_MINUTES = 15; // đồng bộ với giá trị mặc định của entity Quiz ở BE

export type QuizLevelTone = 'green' | 'sky' | 'amber' | 'rose' | 'slate';

interface QuizLevelMeta {
  label: string;
  tone: QuizLevelTone;
  rank: number;
}

const LEVEL_META: Record<string, QuizLevelMeta> = {
  BEGINNER: { label: 'Cơ bản', tone: 'green', rank: 1 },
  EASY: { label: 'Dễ', tone: 'green', rank: 1 },
  INTERN: { label: 'Intern', tone: 'green', rank: 2 },
  FRESHER: { label: 'Fresher', tone: 'sky', rank: 3 },
  JUNIOR: { label: 'Junior', tone: 'sky', rank: 4 },
  INTERMEDIATE: { label: 'Trung bình', tone: 'amber', rank: 5 },
  MEDIUM: { label: 'Trung bình', tone: 'amber', rank: 5 },
  ADVANCED: { label: 'Nâng cao', tone: 'rose', rank: 6 },
  HARD: { label: 'Khó', tone: 'rose', rank: 6 },
  EXPERT: { label: 'Chuyên sâu', tone: 'rose', rank: 7 },
};

const toTitleCase = (value: string) =>
  value
    .toLowerCase()
    .split(/[_\s]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

export const getQuizLevelMeta = (level?: string | null): QuizLevelMeta => {
  const key = (level || '').trim().toUpperCase();
  if (!key) return { label: 'Chưa phân loại', tone: 'slate', rank: 99 };
  return LEVEL_META[key] ?? { label: toTitleCase(key), tone: 'slate', rank: 50 };
};

export const formatQuizLevel = (level?: string | null): string => getQuizLevelMeta(level).label;

export const QUIZ_LEVEL_BADGE_CLASSES: Record<QuizLevelTone, string> = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-800',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-800',
  amber: 'bg-amber-50 text-amber-800 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800',
  rose: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800',
  slate: 'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
};

/** Sắp xếp danh sách level từ DB theo độ khó tăng dần để hiển thị trong bộ lọc. */
export const sortQuizLevels = (levels: string[]): string[] =>
  Array.from(new Set(levels.map((l) => l.trim().toUpperCase()).filter(Boolean))).sort(
    (a, b) => getQuizLevelMeta(a).rank - getQuizLevelMeta(b).rank || a.localeCompare(b)
  );
