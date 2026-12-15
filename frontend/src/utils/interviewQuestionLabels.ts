import type { InterviewModuleType, InterviewQuestion, QuestionType } from '@/types';

/** Nhãn tiếng Việt ngắn gọn cho loại câu hỏi phỏng vấn. */
export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  WARM_UP: 'Khởi động',
  TECHNICAL: 'Kỹ thuật',
  SITUATIONAL: 'Tình huống',
  BEHAVIORAL: 'Hành vi (STAR)',
  FOLLOW_UP: 'Hỏi sâu (Follow-up)',
};

/** Nhãn tiếng Việt cho module năng lực, khớp với InterviewModule.java ở backend. */
export const INTERVIEW_MODULE_LABELS: Record<InterviewModuleType, string> = {
  FUNDAMENTALS: 'Nền tảng kỹ thuật',
  PROBLEM_SOLVING: 'Giải quyết vấn đề',
  CODE_READING: 'Đọc hiểu mã nguồn',
  DEBUGGING: 'Phân tích & gỡ lỗi',
  CODING: 'Lập trình thực chiến',
  TESTING: 'Kiểm thử & chất lượng',
  PROJECT_EXPERIENCE: 'Kinh nghiệm dự án',
  LEARNING_OWNERSHIP: 'Học hỏi & trách nhiệm',
};

export type QuestionLabelInput = Pick<InterviewQuestion, 'questionType' | 'module' | 'isFollowUp' | 'category'>;

export interface QuestionLabels {
  /** Nhãn loại câu hỏi (đã quy về "Hỏi sâu" khi là câu follow-up dạng FOLLOW_UP) */
  typeLabel: string | null;
  /** Nhãn module/chủ đề kỹ năng, null khi không xác định được */
  moduleLabel: string | null;
  /** Câu hỏi đào sâu (follow-up) */
  isFollowUp: boolean;
  /** Hiển thị thêm nhãn "Hỏi sâu" riêng (khi loại câu không phải FOLLOW_UP nhưng isFollowUp = true) */
  showFollowUpBadge: boolean;
  /** Chủ đề chi tiết (category) từ backend, dùng làm chú thích */
  category: string | null;
}

export const getQuestionTypeLabel = (questionType?: QuestionType | string | null): string | null => {
  if (!questionType) return null;
  const key = String(questionType).toUpperCase() as QuestionType;
  return QUESTION_TYPE_LABELS[key] ?? null;
};

export const getInterviewModuleLabel = (module?: InterviewModuleType | string | null): string | null => {
  if (!module) return null;
  const key = String(module).trim().toUpperCase() as InterviewModuleType;
  return INTERVIEW_MODULE_LABELS[key] ?? null;
};

/** Gom toàn bộ nhãn tiếng Việt của một câu hỏi để hiển thị nhất quán ở phòng phỏng vấn và báo cáo. */
export const getQuestionLabels = (question?: QuestionLabelInput | null): QuestionLabels => {
  if (!question) {
    return { typeLabel: null, moduleLabel: null, isFollowUp: false, showFollowUpBadge: false, category: null };
  }
  const isFollowUpType = String(question.questionType || '').toUpperCase() === 'FOLLOW_UP';
  const isFollowUp = Boolean(question.isFollowUp) || isFollowUpType;
  const category = question.category?.trim() || null;

  return {
    typeLabel: getQuestionTypeLabel(question.questionType),
    moduleLabel: getInterviewModuleLabel(question.module),
    isFollowUp,
    showFollowUpBadge: isFollowUp && !isFollowUpType,
    category,
  };
};
