/**
 * Bảng ánh xạ ngữ nghĩa tiếng Việt cho các vị trí ứng tuyển (Position)
 * Dành riêng cho phân hệ quản lý Flashcard & Quiz.
 */

export const FLASHCARD_POSITION_VI_MAP: Record<string, string> = {
  FRONTEND_DEVELOPER: 'Lập trình viên Frontend',
  BACKEND_DEVELOPER: 'Lập trình viên Backend',
  FULLSTACK_DEVELOPER: 'Lập trình viên Fullstack',
  MOBILE_DEVELOPER: 'Lập trình viên Mobile',
  DEVOPS_ENGINEER: 'Kỹ sư DevOps',
  DATA_ENGINEER: 'Kỹ sư Dữ liệu',
  AI_ENGINEER: 'Kỹ sư AI',
  QA_AUTOMATION: 'Kỹ sư QA Tự động',
  QA_QC_ENGINEER: 'Kỹ sư QA / QC',
  ALL: 'Tất cả vị trí',
  OTHER: 'Khác',
};

/**
 * Chuyển đổi mã Position enum (VD: 'FRONTEND_DEVELOPER') sang tên tiếng Việt có ngữ nghĩa tự nhiên.
 * Tránh hiển thị dạng mã UPPERCASE thô ráp trên giao diện.
 */
export function formatPositionToVietnamese(position?: string): string {
  if (!position) return 'Chung cho mọi vị trí';

  const cleanKey = position.trim().toUpperCase();

  // Kiểm tra bảng map trực tiếp
  if (FLASHCARD_POSITION_VI_MAP[cleanKey]) {
    return FLASHCARD_POSITION_VI_MAP[cleanKey];
  }

  // Khớp theo từ khóa thông dụng nếu có biến thể từ backend
  if (cleanKey.includes('FRONTEND') || cleanKey.includes('FRONT_END')) {
    return 'Lập trình viên Frontend';
  }
  if (cleanKey.includes('BACKEND') || cleanKey.includes('BACK_END')) {
    return 'Lập trình viên Backend';
  }
  if (cleanKey.includes('FULLSTACK') || cleanKey.includes('FULL_STACK')) {
    return 'Lập trình viên Fullstack';
  }
  if (cleanKey.includes('MOBILE') || cleanKey.includes('ANDROID') || cleanKey.includes('IOS')) {
    return 'Lập trình viên Mobile';
  }
  if (cleanKey.includes('DEVOPS') || cleanKey.includes('CLOUD')) {
    return 'Kỹ sư DevOps';
  }
  if (cleanKey.includes('DATA')) {
    return 'Kỹ sư Dữ liệu';
  }
  if (cleanKey.includes('AI') || cleanKey.includes('ML')) {
    return 'Kỹ sư AI';
  }
  if (cleanKey.includes('QA') || cleanKey.includes('TEST')) {
    return 'Kỹ sư QA / QC';
  }

  // Fallback định dạng chữ hoa đầu từ: 'JAVA_DEV' -> 'Java Dev'
  return position
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

/**
 * Danh sách vị trí chuẩn cho dropdown bộ lọc / lựa chọn tại phân hệ Flashcard & Quiz
 */
export const FLASHCARD_POSITION_OPTIONS = [
  { value: 'ALL', label: 'Tất cả vị trí' },
  { value: 'BACKEND_DEVELOPER', label: 'Lập trình viên Backend' },
  { value: 'FRONTEND_DEVELOPER', label: 'Lập trình viên Frontend' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Lập trình viên Fullstack' },
  { value: 'MOBILE_DEVELOPER', label: 'Lập trình viên Mobile' },
  { value: 'DEVOPS_ENGINEER', label: 'Kỹ sư DevOps' },
  { value: 'DATA_ENGINEER', label: 'Kỹ sư Dữ liệu' },
  { value: 'AI_ENGINEER', label: 'Kỹ sư AI' },
  { value: 'QA_AUTOMATION', label: 'Kỹ sư QA Tự động' },
  { value: 'QA_QC_ENGINEER', label: 'Kỹ sư QA / QC' },
  { value: 'OTHER', label: 'Khác' },
];

export const POSITION_OPTIONS = FLASHCARD_POSITION_OPTIONS;
export const POSITION_VI_MAP = FLASHCARD_POSITION_VI_MAP;
export const POSITION_SELECT_OPTIONS = FLASHCARD_POSITION_OPTIONS.filter((p) => p.value !== 'ALL');
