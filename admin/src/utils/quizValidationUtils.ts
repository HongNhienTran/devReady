import { QuizQuestionDetailItem } from '@/types';

export const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export interface QuestionValidationResult {
  isValid: boolean;
  message?: string;
  field?: 'questionText' | 'options' | 'correctOption';
  optionIndex?: number;
}

/**
 * Kiểm tra tính hợp lệ của câu hỏi trắc nghiệm:
 * Chỉ báo đúng vị trí thiếu:
 * 1. Nội dung câu hỏi trống -> báo thiếu nội dung câu hỏi
 * 2. Phương án nào trống -> báo thiếu phương án đó (A, B, C hoặc D)
 * 3. Chưa chọn đáp án đúng -> báo chưa chọn đáp án đúng
 */
export const validateQuizQuestion = (
  q: QuizQuestionDetailItem | null | undefined,
  questionNumber: number
): QuestionValidationResult => {
  if (!q) {
    return {
      isValid: false,
      message: `Câu #${questionNumber}: Không có dữ liệu.`,
    };
  }

  // 1. Kiểm tra nội dung câu hỏi
  if (!q.questionText || !q.questionText.trim()) {
    return {
      isValid: false,
      field: 'questionText',
      message: `Câu #${questionNumber}: Chưa nhập nội dung câu hỏi.`,
    };
  }

  // 2. Kiểm tra từng phương án trả lời (chỉ báo đúng phương án bị thiếu)
  if (!q.options || q.options.length < 4) {
    return {
      isValid: false,
      field: 'options',
      message: `Câu #${questionNumber}: Phải có đủ 4 phương án trả lời.`,
    };
  }

  const emptyOptIdx = q.options.findIndex(
    (opt) => !opt.content || !opt.content.trim()
  );
  if (emptyOptIdx !== -1) {
    const label = OPTION_LABELS[emptyOptIdx] || `${emptyOptIdx + 1}`;
    return {
      isValid: false,
      field: 'options',
      optionIndex: emptyOptIdx,
      message: `Câu #${questionNumber}: Chưa nhập nội dung phương án ${label}.`,
    };
  }

  // 3. Kiểm tra chọn đáp án đúng
  const hasCorrect = q.options.some((opt) => Boolean(opt.isCorrect));
  if (!hasCorrect) {
    return {
      isValid: false,
      field: 'correctOption',
      message: `Câu #${questionNumber}: Chưa chọn đáp án đúng.`,
    };
  }

  return { isValid: true };
};
