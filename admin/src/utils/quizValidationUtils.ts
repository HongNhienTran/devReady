import { QuizQuestionDetailItem } from '@/types';

export const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export interface QuestionValidationResult {
  isValid: boolean;
  message?: string;
  field?: 'questionText' | 'options' | 'correctOption';
  optionIndex?: number;
}

export interface SettingsValidationResult {
  isValid: boolean;
  message?: string;
  field?: 'title' | 'durationMinutes' | 'passingScore' | 'topic' | 'level' | 'targetPosition';
}

export interface QuizSetValidationResult {
  isValid: boolean;
  targetTab: 'SETTINGS' | 'EDITOR';
  settingsError?: SettingsValidationResult;
  questionError?: QuestionValidationResult & { questionIndex: number };
  message: string;
}

/**
 * Kiểm tra tính hợp lệ của cấu hình bộ đề thi (Settings)
 */
export const validateQuizSetSettings = (settings: {
  title: string;
  durationMinutes: number | string;
  passingScore: number | string;
  topic?: string;
  level?: string;
  targetPosition?: string;
}): SettingsValidationResult => {
  if (!settings.title || !settings.title.trim()) {
    return {
      isValid: false,
      field: 'title',
      message: 'Vui lòng nhập tiêu đề cho bộ đề thi.',
    };
  }

  if (settings.topic !== undefined && !settings.topic.trim()) {
    return {
      isValid: false,
      field: 'topic',
      message: 'Vui lòng chọn công nghệ / chủ đề cho bộ đề thi.',
    };
  }

  if (settings.level !== undefined && !settings.level.trim()) {
    return {
      isValid: false,
      field: 'level',
      message: 'Vui lòng chọn cấp bậc cho bộ đề thi.',
    };
  }

  if (settings.targetPosition !== undefined && !settings.targetPosition.trim()) {
    return {
      isValid: false,
      field: 'targetPosition',
      message: 'Vui lòng chọn vị trí mục tiêu cho bộ đề thi.',
    };
  }

  if (
    settings.durationMinutes === '' ||
    settings.durationMinutes === undefined ||
    settings.durationMinutes === null
  ) {
    return {
      isValid: false,
      field: 'durationMinutes',
      message: 'Vui lòng nhập thời lượng làm bài (từ 1 đến 180 phút).',
    };
  }

  const duration = Number(settings.durationMinutes);
  if (isNaN(duration) || duration < 1 || duration > 180) {
    return {
      isValid: false,
      field: 'durationMinutes',
      message: 'Thời lượng làm bài phải từ 1 đến 180 phút.',
    };
  }

  if (
    settings.passingScore === '' ||
    settings.passingScore === undefined ||
    settings.passingScore === null
  ) {
    return {
      isValid: false,
      field: 'passingScore',
      message: 'Vui lòng nhập điểm đạt yêu cầu (từ 1% đến 100%).',
    };
  }

  const score = Number(settings.passingScore);
  if (isNaN(score) || score < 1 || score > 100) {
    return {
      isValid: false,
      field: 'passingScore',
      message: 'Điểm đạt yêu cầu phải từ 1% đến 100%.',
    };
  }

  return { isValid: true };
};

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
      message: `Câu${questionNumber}: Không có dữ liệu.`,
    };
  }

  // 1. Kiểm tra nội dung câu hỏi
  if (!q.questionText || !q.questionText.trim()) {
    return {
      isValid: false,
      field: 'questionText',
      message: `Câu${questionNumber}: Chưa nhập nội dung câu hỏi.`,
    };
  }

  // 2. Kiểm tra từng phương án trả lời (chỉ báo đúng phương án bị thiếu)
  if (!q.options || q.options.length < 4) {
    return {
      isValid: false,
      field: 'options',
      message: `Câu${questionNumber}: Phải có đủ 4 phương án trả lời.`,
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
      message: `Câu${questionNumber}: Chưa nhập nội dung phương án ${label}.`,
    };
  }

  // 3. Kiểm tra chọn đáp án đúng
  const hasCorrect = q.options.some((opt) => Boolean(opt.isCorrect));
  if (!hasCorrect) {
    return {
      isValid: false,
      field: 'correctOption',
      message: `Câu${questionNumber}: Chưa chọn đáp án đúng.`,
    };
  }

  return { isValid: true };
};

/**
 * Kiểm tra toàn bộ bộ đề thi (cả cấu hình và từng câu hỏi)
 */
export const validateFullQuizSet = (
  settings: {
    title: string;
    durationMinutes: number | string;
    passingScore: number | string;
    topic?: string;
    level?: string;
    targetPosition?: string;
  },
  questions: QuizQuestionDetailItem[]
): QuizSetValidationResult => {
  // 1. Kiểm tra cấu hình bộ đề trước
  const settingsValidation = validateQuizSetSettings(settings);
  if (!settingsValidation.isValid) {
    return {
      isValid: false,
      targetTab: 'SETTINGS',
      settingsError: settingsValidation,
      message: settingsValidation.message || 'Cấu hình bộ đề chưa hợp lệ.',
    };
  }

  // 2. Kiểm tra danh sách câu hỏi
  if (!questions || questions.length === 0) {
    return {
      isValid: false,
      targetTab: 'EDITOR',
      message: 'Bộ đề thi phải có ít nhất 1 câu hỏi.',
    };
  }

  // 3. Kiểm tra từng câu hỏi (tìm câu đầu tiên bị lỗi)
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const qValidation = validateQuizQuestion(q, i + 1);
    if (!qValidation.isValid) {
      return {
        isValid: false,
        targetTab: 'EDITOR',
        questionError: {
          ...qValidation,
          questionIndex: i,
        },
        message: qValidation.message || `Câu${i + 1} chưa hợp lệ! Vui lòng kiểm tra lại.`,
      };
    }
  }

  return { isValid: true, targetTab: 'SETTINGS', message: '' };
};
