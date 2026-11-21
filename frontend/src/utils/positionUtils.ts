/**
 * Bảng ánh xạ ngữ nghĩa tiếng Việt cho các vị trí ứng tuyển (Position)
 * Dành riêng cho phân hệ Flashcard & Quiz.
 */

export const FLASHCARD_POSITION_VI_MAP: Record<string, string> = {
  FRONTEND_DEVELOPER: 'Frontend Developer',
  BACKEND_DEVELOPER: 'Backend Developer',
  FULLSTACK_DEVELOPER: 'Fullstack Developer',
  MOBILE_DEVELOPER: 'Mobile Developer',
  DEVOPS_ENGINEER: 'DevOps / Cloud Engineer',
  DATA_ENGINEER: 'Data Engineer',
  AI_ENGINEER: 'AI / Machine Learning Engineer',
  QA_AUTOMATION: 'QA / Automation Tester',
  ALL: 'Tất cả vị trí',
};

export const POSITION_VI_MAP = FLASHCARD_POSITION_VI_MAP;

/**
 * Chuẩn hóa chuỗi vị trí bất kỳ (tên tiếng Anh, tiếng Việt hoặc mã Enum) về đúng 1 trong 8 mã Enum Position chuẩn.
 * Trả về chuỗi rỗng '' nếu không khớp với vị trí nào.
 */
export function normalizeToPositionEnum(rawPosition?: string | null): string {
  if (!rawPosition) return '';
  const clean = rawPosition.trim().toUpperCase();
  if (!clean || clean === 'ALL') return '';

  if (FLASHCARD_POSITION_VI_MAP[clean]) {
    return clean;
  }

  if (clean.includes('FRONTEND') || clean.includes('FRONT_END') || clean.includes('FRONT-END')) {
    return 'FRONTEND_DEVELOPER';
  }
  if (clean.includes('BACKEND') || clean.includes('BACK_END') || clean.includes('BACK-END')) {
    return 'BACKEND_DEVELOPER';
  }
  if (clean.includes('FULLSTACK') || clean.includes('FULL_STACK') || clean.includes('FULL-STACK')) {
    return 'FULLSTACK_DEVELOPER';
  }
  if (clean.includes('MOBILE') || clean.includes('ANDROID') || clean.includes('IOS') || clean.includes('FLUTTER')) {
    return 'MOBILE_DEVELOPER';
  }
  if (clean.includes('DEVOPS') || clean.includes('CLOUD')) {
    return 'DEVOPS_ENGINEER';
  }
  if (clean.includes('DATA')) {
    return 'DATA_ENGINEER';
  }
  if (clean.includes('AI') || clean.includes('MACHINE LEARNING') || clean.includes('KỸ SƯ AI')) {
    return 'AI_ENGINEER';
  }
  if (clean.includes('QA') || clean.includes('QC') || clean.includes('TEST')) {
    return 'QA_AUTOMATION';
  }

  return '';
}

/**
 * Chuyển đổi mã Position enum (VD: 'FRONTEND_DEVELOPER') sang nhãn hiển thị chuẩn đồng nhất với trang Phỏng vấn.
 */
export function formatPositionToVietnamese(position?: string): string {
  if (!position) return 'Chung cho mọi vị trí';

  const norm = normalizeToPositionEnum(position);
  if (norm && FLASHCARD_POSITION_VI_MAP[norm]) {
    return FLASHCARD_POSITION_VI_MAP[norm];
  }

  const cleanKey = position.trim().toUpperCase();
  if (FLASHCARD_POSITION_VI_MAP[cleanKey]) {
    return FLASHCARD_POSITION_VI_MAP[cleanKey];
  }

  return position
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Danh sách 8 vị trí chuẩn đồng nhất với trang Luyện phỏng vấn cho dropdown bộ lọc tại phân hệ Flashcard & Quiz
 */
export const FLASHCARD_POSITION_OPTIONS = [
  { value: 'ALL', label: 'Tất cả vị trí' },
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps / Cloud Engineer' },
  { value: 'DATA_ENGINEER', label: 'Data Engineer' },
  { value: 'AI_ENGINEER', label: 'AI / Machine Learning Engineer' },
  { value: 'QA_AUTOMATION', label: 'QA / Automation Tester' },
];

export const POSITION_OPTIONS = FLASHCARD_POSITION_OPTIONS;
export const POSITION_SELECT_OPTIONS = FLASHCARD_POSITION_OPTIONS.filter((p) => p.value !== 'ALL');

