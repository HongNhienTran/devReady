import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Trash2,
  ChevronUp,
  ChevronDown,
  Code2,
  HelpCircle,
  Search,
  Copy,
  Check,
  Plus,
  AlertCircle,
} from 'lucide-react';
import { QuizQuestionDetailItem } from '@/types';
import {
  parseCodeSnippet,
  serializeCodeSnippet,
  SUPPORTED_CODE_LANGUAGES,
} from '@/utils/codeSnippetUtils';
import { validateQuizQuestion, OPTION_LABELS, QuestionValidationResult } from '@/utils/quizValidationUtils';

interface QuizSetEditorTabProps {
  questions: QuizQuestionDetailItem[];
  onQuestionsChange: (questions: QuizQuestionDetailItem[]) => void;
  onAddNewQuestion: () => void;
  onOpenPoolPicker: () => void;
  onOpenImport: () => void;
  durationMinutes?: number | '';
  passingScore?: number | '';
  topic?: string;
  activeQuestionIndex?: number;
  onActiveQuestionIndexChange?: (index: number) => void;
  validationError?: QuestionValidationResult | null;
  onValidationErrorChange?: (res: QuestionValidationResult | null) => void;
}

export const QuizSetEditorTab: React.FC<QuizSetEditorTabProps> = ({
  questions = [],
  onQuestionsChange,
  onAddNewQuestion,
  durationMinutes: _durationMinutes = '',
  topic = 'TypeScript',
  activeQuestionIndex: externalActiveIndex,
  onActiveQuestionIndexChange,
  validationError: externalValidationError,
  onValidationErrorChange,
}) => {
  // Trạng thái câu hỏi đang chọn chỉnh sửa (0-indexed)
  const [internalActiveIndex, setInternalActiveIndex] = useState<number>(0);
  const activeQuestionIndex =
    externalActiveIndex !== undefined ? externalActiveIndex : internalActiveIndex;

  const setActiveQuestionIndex = (index: number) => {
    if (onActiveQuestionIndexChange) {
      onActiveQuestionIndexChange(index);
    } else {
      setInternalActiveIndex(index);
    }
  };

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string | null>(null);
  const [internalValidationError, setInternalValidationError] =
    useState<QuestionValidationResult | null>(null);

  const validationError =
    externalValidationError !== undefined
      ? externalValidationError
      : internalValidationError;

  const setValidationError = (res: QuestionValidationResult | null) => {
    if (onValidationErrorChange) {
      onValidationErrorChange(res);
    } else {
      setInternalValidationError(res);
    }
  };

  const [isCopied, setIsCopied] = useState<boolean>(false);

  const activeItemRef = useRef<HTMLDivElement | null>(null);
  const questionInputRef = useRef<HTMLTextAreaElement | null>(null);
  const optionInputRefs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const correctOptionSectionRef = useRef<HTMLDivElement | null>(null);

  // Đảm bảo activeQuestionIndex luôn hợp lệ
  const safeIndex = useMemo(() => {
    if (!questions || questions.length === 0) return 0;
    return Math.min(Math.max(0, activeQuestionIndex), questions.length - 1);
  }, [activeQuestionIndex, questions?.length]);

  useEffect(() => {
    setSelectedLanguage(null);
  }, [safeIndex]);

  const currentQuestion = (questions && questions.length > 0) ? questions[safeIndex] : null;

  // Kiểm tra trước khi chuyển câu hỏi
  const handleSelectQuestion = (targetIndex: number) => {
    if (targetIndex === safeIndex) return;

    // Kiểm tra câu hỏi hiện tại: nội dung câu hỏi, 4 đáp án và đáp án đúng
    if (currentQuestion) {
      const validation = validateQuizQuestion(currentQuestion, safeIndex + 1);
      if (!validation.isValid) {
        setValidationError(validation);
        return;
      }
    }

    setValidationError(null);
    setActiveQuestionIndex(targetIndex);
  };

  // Quản lý thứ tự & xóa câu hỏi
  const handleRemoveQuestion = (index: number) => {
    const updated = questions.filter((_, i) => i !== index);
    onQuestionsChange(updated);
    if (activeQuestionIndex >= updated.length - 1) {
      setActiveQuestionIndex(Math.max(0, updated.length - 1));
    }
  };
  const autoResizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };
  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const copy = [...questions];
    const temp = copy[index - 1];
    copy[index - 1] = copy[index];
    copy[index] = temp;
    onQuestionsChange(copy);
    setActiveQuestionIndex(index - 1);
  };

  const handleMoveDown = (index: number) => {
    if (index === questions.length - 1) return;
    const copy = [...questions];
    const temp = copy[index + 1];
    copy[index + 1] = copy[index];
    copy[index] = temp;
    onQuestionsChange(copy);
    setActiveQuestionIndex(index + 1);
  };

  // Cập nhật các trường thông tin của câu hỏi hiện tại
  const handleQuestionTextChange = (index: number, text: string) => {
    const copy = [...questions];
    copy[index] = { ...copy[index], questionText: text };
    onQuestionsChange(copy);
    if (validationError?.field === 'questionText' && text.trim()) {
      setValidationError(null);
    }
  };

  const handleCodeSnippetChange = (index: number, code: string) => {
    const copy = [...questions];
    copy[index] = { ...copy[index], codeSnippet: code };
    onQuestionsChange(copy);
  };

  const handleExplanationChange = (index: number, exp: string) => {
    const copy = [...questions];
    copy[index] = { ...copy[index], explanation: exp };
    onQuestionsChange(copy);
  };

  const handleOptionContentChange = (
    qIndex: number,
    optIndex: number,
    content: string
  ) => {
    const copy = [...questions];
    const opts = [...(copy[qIndex].options || [])];
    opts[optIndex] = { ...opts[optIndex], content };
    copy[qIndex] = { ...copy[qIndex], options: opts };
    onQuestionsChange(copy);
    if (
      validationError?.field === 'options' &&
      validationError.optionIndex === optIndex &&
      content.trim()
    ) {
      setValidationError(null);
    }
  };

  const handleOptionCorrectChange = (qIndex: number, optIndex: number) => {
    const copy = [...questions];
    const opts = (copy[qIndex].options || []).map((opt, i) => ({
      ...opt,
      isCorrect: i === optIndex,
    }));
    copy[qIndex] = { ...copy[qIndex], options: opts };
    onQuestionsChange(copy);
    if (validationError?.field === 'correctOption') {
      setValidationError(null);
    }
  };

  const currentSnippet = useMemo(() => {
    return parseCodeSnippet(currentQuestion?.codeSnippet, topic);
  }, [currentQuestion?.codeSnippet, topic]);

  const activeLang = selectedLanguage || currentSnippet.lang;

  // Sao chép code ví dụ
  const handleCopyCode = () => {
    if (!currentSnippet.code) return;
    navigator.clipboard.writeText(currentSnippet.code);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  const handleCodeChange = (text: string) => {
    if (!text.trim()) {
      handleCodeSnippetChange(safeIndex, '');
      return;
    }
    const parsed = parseCodeSnippet(text, activeLang);
    if (parsed.isJson) {
      handleCodeSnippetChange(safeIndex, serializeCodeSnippet(parsed.code, parsed.lang));
    } else {
      handleCodeSnippetChange(safeIndex, serializeCodeSnippet(text, activeLang));
    }
  };

  const handleLanguageChange = (newLang: string) => {
    setSelectedLanguage(newLang);
    if (currentSnippet.code.trim()) {
      handleCodeSnippetChange(safeIndex, serializeCodeSnippet(currentSnippet.code, newLang));
    }
  };

  // Tính số dòng code snippet để render số thứ tự dòng 1, 2...
  const lineCount = useMemo(() => {
    if (!currentSnippet.code) return 2;
    const count = currentSnippet.code.split('\n').length;
    return Math.max(2, count);
  }, [currentSnippet.code]);

  const lineNumbers = useMemo(() => {
    return Array.from({ length: lineCount }, (_, i) => i + 1);
  }, [lineCount]);

  // Danh sách câu hỏi lọc theo từ khóa tìm kiếm
  const filteredQuestions = useMemo(() => {
    if (!questions || !Array.isArray(questions)) return [];
    return questions
      .map((q, idx) => ({ question: q, originalIndex: idx }))
      .filter(({ question }) => {
        if (!question) return false;
        if (!searchQuery.trim()) return true;
        return (question.questionText || '')
          .toLowerCase()
          .includes(searchQuery.toLowerCase().trim());
      });
  }, [questions, searchQuery]);

  // Xóa bộ lọc tìm kiếm khi số lượng câu hỏi thay đổi để luôn nhìn thấy câu mới
  useEffect(() => {
    if (searchQuery) {
      setSearchQuery('');
    }
  }, [questions.length]);

  // Tự động cuộn đến câu hỏi đang chọn trong danh sách bên phải
  useEffect(() => {
    try {
      if (activeItemRef.current) {
        activeItemRef.current.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    } catch {
      // Ignore scrollIntoView errors in edge environments
    }
  }, [safeIndex, questions.length]);

  // Tự động focus vào ô nhập nội dung câu hỏi khi là câu hỏi mới (chưa có nội dung)
  useEffect(() => {
    if (currentQuestion && !currentQuestion.questionText) {
      const timer = setTimeout(() => {
        questionInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [safeIndex, questions.length]);

  // Tự động cuộn đến đúng vị trí bị lỗi để người dùng biết nhập
  useEffect(() => {
    if (!validationError) return;

    const timer = setTimeout(() => {
      try {
        if (validationError.field === 'questionText') {
          if (questionInputRef.current) {
            questionInputRef.current.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
            questionInputRef.current.focus();
          }
        } else if (validationError.field === 'options') {
          const optIdx = validationError.optionIndex ?? 0;
          const optEl = optionInputRefs.current[optIdx];
          if (optEl) {
            optEl.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
            optEl.focus();
          }
        } else if (validationError.field === 'correctOption') {
          if (correctOptionSectionRef.current) {
            correctOptionSectionRef.current.scrollIntoView({
              behavior: 'smooth',
              block: 'center',
            });
          }
        }
      } catch {
        // Ignored
      }
    }, 100);

    return () => clearTimeout(timer);
  }, [validationError, safeIndex]);

  if (!questions || questions.length === 0 || !currentQuestion) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center p-8 bg-white rounded-2xl border border-slate-200/90 shadow-2xs">
        <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
          <HelpCircle className="w-7 h-7" />
        </div>
        <h3 className="text-base font-bold text-slate-900">
          Bộ đề chưa có câu hỏi nào
        </h3>
        <p className="text-xs text-slate-500 max-w-sm text-center mt-1 mb-4">
          Bấm nút "Thêm câu hỏi" để bắt đầu soạn câu hỏi trắc nghiệm hoặc nhập từ file.
        </p>
        <button
          type="button"
          onClick={onAddNewQuestion}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Thêm câu hỏi đầu tiên</span>
        </button>
      </div>
    );
  }

  return (
    <div className="h-full w-full flex flex-col lg:flex-row gap-4 items-stretch overflow-hidden">
      {/* ========================================================= */}
      {/* LEFT COLUMN: ACTIVE QUESTION EDITOR                       */}
      {/* ========================================================= */}
      <div className="flex-1 min-w-0 h-full flex flex-col bg-white rounded-2xl border-2 border-blue-200/90 shadow-2xs overflow-hidden">
        {/* Top Header of Question Card */}
        <div className="shrink-0 px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-white">
          <div className="inline-flex items-center px-3.5 py-1 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs border border-blue-100/60 shadow-2xs">
            Câu {safeIndex + 1} / {questions.length}
          </div>

          <div className="flex items-center gap-1">
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => handleMoveUp(safeIndex)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                title="Di chuyển câu hỏi lên trên"
              >
                <ChevronUp className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={safeIndex === questions.length - 1}
                onClick={() => handleMoveDown(safeIndex)}
                className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-50 disabled:opacity-30 disabled:pointer-events-none transition cursor-pointer"
                title="Di chuyển câu hỏi xuống dưới"
              >
                <ChevronDown className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleRemoveQuestion(safeIndex)}
                className="p-1.5 rounded-lg border border-rose-200 bg-rose-50/40 text-rose-500 hover:text-rose-600 hover:bg-rose-100 transition cursor-pointer ml-1"
                title="Xóa câu hỏi khỏi đề thi"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Question Body: Contains all textareas */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* 1. Question Text */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5">
              Nội dung câu hỏi <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <textarea
                rows={3}
                value={currentQuestion.questionText || ''}
                ref={(el) => {
                  questionInputRef.current = el;
                  autoResizeTextarea(el);
                }}
                onChange={(e) => {
                  handleQuestionTextChange(safeIndex, e.target.value);
                  autoResizeTextarea(e.currentTarget);
                }}
                maxLength={500}
                placeholder="Nhập nội dung câu hỏi trắc nghiệm (Bắt buộc)..."
                className={`w-full p-3.5 pb-6 rounded-xl border-2 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition resize-none overflow-hidden min-h-[72px] ${
                  validationError?.field === 'questionText'
                    ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/20'
                    : 'border-blue-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                }`}
              />
              <div className="absolute right-3.5 bottom-2 text-[10px] text-slate-400 font-mono select-none">
                {(currentQuestion.questionText || '').length}/500
              </div>
            </div>
            {validationError?.field === 'questionText' && (
              <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{validationError.message}</span>
              </p>
            )}
          </div>

          {/* 2. Code Snippet Block (Optional) */}
          <div>
            <label className="block text-sm font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
              <Code2 className="w-3.5 h-3.5 text-blue-600" />
              <span>Đoạn code đính kèm </span>
              <span className="text-slate-400 font-normal text-xs">(tùy chọn)</span>
            </label>

            <div className="relative rounded-xl bg-slate-900 p-3 pt-3 text-xs font-mono overflow-hidden">
              {/* Badges in top-right */}
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono text-slate-500 select-none">
                  {lineNumbers.length} dòng
                </span>
                <div className="flex items-center gap-2">
                  <select
                    value={activeLang}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="px-2 py-0.5 rounded bg-slate-800 text-[11px] font-semibold text-slate-300 border border-slate-700 outline-none hover:border-slate-600 focus:border-blue-500 cursor-pointer"
                  >
                    {SUPPORTED_CODE_LANGUAGES.map((lang) => (
                      <option key={lang.value} value={lang.value} className="bg-slate-900 text-slate-200">
                        {lang.label}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white transition cursor-pointer"
                    title="Sao chép đoạn code"
                  >
                    {isCopied ? (
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>

              {/* Code Editor with Line Numbers */}
              <div className="flex gap-3">
                <div className="select-none text-slate-600 text-right pr-2.5 font-mono text-xs leading-5 border-r border-slate-800 min-w-[20px]">
                  {lineNumbers.map((num) => (
                    <div key={num}>{num}</div>
                  ))}
                </div>
                <textarea
                  rows={Math.max(2, Math.min(8, lineNumbers.length))}
                  ref={autoResizeTextarea}
                  value={currentSnippet.code}
                  onChange={(e) => handleCodeChange(e.target.value)}
                  placeholder="// Nhập đoạn code minh họa..."
                  className="flex-1 bg-transparent text-emerald-300 font-mono text-xs outline-none resize-none leading-5 overflow-y-auto placeholder:text-slate-600"
                />
              </div>
            </div>
          </div>

          {/* 3. 4 Options Grid/Stack */}
          <div ref={correctOptionSectionRef}>
            <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <label className="text-sm font-bold text-emerald-700">
                  Đáp án <span className="text-rose-500">*</span>
                </label>
                <span className="text-xs text-emerald-700 font-normal">
                  (Click chọn đáp án ĐÚNG)
                </span>
              </div>
              {validationError?.field === 'correctOption' && (
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 shadow-2xs">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                  {validationError.message}
                </span>
              )}
            </div>

            <div className="space-y-2">
              {(currentQuestion.options || []).map((opt, optIdx) => {
                const isCorrect = Boolean(opt.isCorrect);
                const isOptError =
                  validationError?.field === 'options' &&
                  validationError.optionIndex === optIdx;
                return (
                  <div key={optIdx} className="space-y-1">
                    <div
                      onClick={() => handleOptionCorrectChange(safeIndex, optIdx)}
                      className={`flex items-start gap-3 p-3 rounded-xl border-2 transition cursor-pointer hover:border-blue-500/50 ${
                        isCorrect
                          ? 'border-2 border-blue-500 bg-blue-50/50 shadow-2xs'
                          : isOptError
                          ? 'border-2 border-rose-400 bg-rose-50/10'
                          : 'border border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      {/* Radio indicator */}
                      <div className="pt-0.5">
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition ${
                            isCorrect
                              ? 'border-blue-600 bg-blue-600 text-white'
                              : isOptError
                              ? 'border-rose-400 bg-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {isCorrect && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                      </div>

                      {/* Option Letter (A., B., C., D.) */}
                      <span
                        className={`text-xs font-bold pt-0.5 shrink-0 ${
                          isCorrect
                            ? 'text-blue-700'
                            : isOptError
                            ? 'text-rose-600'
                            : 'text-slate-700'
                        }`}
                      >
                        {OPTION_LABELS[optIdx] || `${optIdx + 1}`}.
                      </span>

                      {/* Option Textarea (preserved) */}
                      <textarea
                        rows={1}
                        value={opt.content}
                        ref={(el) => {
                          optionInputRefs.current[optIdx] = el;
                          autoResizeTextarea(el);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          handleOptionContentChange(safeIndex, optIdx, e.target.value)
                        }
                        maxLength={500}
                        placeholder={`Phương án ${
                          OPTION_LABELS[optIdx] || optIdx + 1
                        }...`}
                        className="flex-1 min-w-0 bg-transparent text-xs font-medium text-slate-800 outline-none overflow-y-auto placeholder:text-slate-400"
                      />
                    </div>
                    {isOptError && (
                      <p className="text-[11px] text-rose-600 font-semibold flex items-center gap-1 pl-7">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>{validationError.message}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 4. Collapsible Explanation Section */}
          <div className="rounded-xl border-2 border-orange-200 bg-orange-50">
            <span className="block text-sm font-bold text-orange-800 p-2">
              Giải thích đáp án
            </span>

            <div className="px-4 pb-3.5 pt-1">
              <textarea
                rows={3}
                value={currentQuestion.explanation || ''}
                onChange={(e) =>
                  handleExplanationChange(safeIndex, e.target.value)
                }
                placeholder="Nhập giải thích chi tiết cho đáp án đúng..."
                className="w-full p-3 rounded-lg border border-orange-200 bg-white text-xs font-medium text-slate-800 outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-300 resize-none overflow-hidden placeholder:text-slate-400 leading-relaxed"
              />
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================= */}
      {/* RIGHT COLUMN: QUESTION LIST (Danh sách câu hỏi)          */}
      {/* ========================================================= */}
      <div className="w-full lg:w-80 xl:w-96 shrink-0 h-full flex flex-col bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        {/* Header & Search */}
        <div className="shrink-0 p-4 pb-3 border-b border-slate-100 bg-white">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-slate-900 text-sm">
              Danh sách câu hỏi ({questions.length})
            </h3>
            {searchQuery && (
              <span className="text-[11px] text-slate-400">
                Tìm thấy {filteredQuestions.length} câu
              </span>
            )}
          </div>

          <div className="relative mt-2.5">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm theo nội dung câu hỏi..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
            />
          </div>
        </div>

        {/* Scrollable Questions List */}
        <div className="flex-1 min-h-0 overflow-y-auto p-2.5 sm:p-3 space-y-1">
          {filteredQuestions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">
              Không tìm thấy câu hỏi phù hợp.
            </div>
          ) : (
            filteredQuestions.map(({ question, originalIndex }) => {
              const isActive = originalIndex === safeIndex;
              const isCurrentInvalid = isActive && Boolean(validationError);
              return (
                <div
                  key={originalIndex}
                  ref={isActive ? activeItemRef : null}
                  onClick={() => handleSelectQuestion(originalIndex)}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-xs transition cursor-pointer ${
                    isActive
                      ? isCurrentInvalid
                        ? 'bg-rose-50/90 border border-rose-300 text-rose-900 font-semibold shadow-2xs'
                        : 'bg-blue-50/90 border border-blue-200 text-blue-900 font-semibold shadow-2xs'
                      : 'bg-white hover:bg-slate-50 text-slate-700 border border-transparent'
                  }`}
                >
                  {/* Number badge */}
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${
                      isActive
                        ? isCurrentInvalid
                          ? 'bg-rose-100 text-rose-600'
                          : 'bg-blue-100 text-blue-600'
                        : 'text-slate-500'
                    }`}
                  >
                    {originalIndex + 1}
                  </span>

                  {/* Question text snippet */}
                  <span className="flex-1 min-w-0 truncate text-slate-800">
                    {question.questionText?.trim() || '(Chưa có nội dung câu hỏi)'}
                  </span>

                  {isCurrentInvalid && (
                    <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
