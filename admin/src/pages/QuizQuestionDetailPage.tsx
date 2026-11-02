import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Save,
  HelpCircle,
  Code2,
  Check,
  Copy,
  AlertCircle,
  CheckCircle2,
  ChevronDown,
} from 'lucide-react';
import { adminLearningService } from '@/services/adminLearningService';
import { QuizOptionItem, QuizQuestionItem } from '@/types';
import {
  parseCodeSnippet,
  serializeCodeSnippet,
  SUPPORTED_CODE_LANGUAGES,
  detectLanguageFromTopic,
} from '@/utils/codeSnippetUtils';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const TECHNOLOGY_OPTIONS = [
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

const LEVEL_OPTIONS = [
  { value: 'INTERN', label: 'Intern' },
  { value: 'FRESHER', label: 'Fresher' },
  { value: 'JUNIOR', label: 'Junior' },
  { value: 'MIDDLE', label: 'Middle' },
  { value: 'SENIOR', label: 'Senior' },
];

const POSITION_OPTIONS = [
  { value: 'FRONTEND_DEVELOPER', label: 'Frontend Developer' },
  { value: 'BACKEND_DEVELOPER', label: 'Backend Developer' },
  { value: 'FULLSTACK_DEVELOPER', label: 'Fullstack Developer' },
  { value: 'DEVOPS_ENGINEER', label: 'DevOps Engineer' },
  { value: 'MOBILE_DEVELOPER', label: 'Mobile Developer' },
  { value: 'QA_QC_ENGINEER', label: 'QA / QC Engineer' },
];

interface SingleQuestionValidationError {
  field?: 'technology' | 'level' | 'targetPositions' | 'questionText' | 'options' | 'correctOption';
  optionIndex?: number;
  message: string;
}

export const QuizQuestionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  // Xác định câu hỏi mới: param không có id, id === 'new', hoặc đường dẫn kết thúc bằng /quizzes/questions/new
  const isNew = !id || id === 'new' || location.pathname.endsWith('/quizzes/questions/new');

  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<SingleQuestionValidationError | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Form states - để placeholder khi tạo mới
  const [technology, setTechnology] = useState('');
  const [level, setLevel] = useState('');
  const [targetPositions, setTargetPositions] = useState('');
  const [questionText, setQuestionText] = useState('');
  const [codeLang, setCodeLang] = useState('javascript');
  const [codeText, setCodeText] = useState('');
  const [explanation, setExplanation] = useState('');

  const [options, setOptions] = useState<QuizOptionItem[]>([
    { content: '', isCorrect: false, orderIndex: 1 },
    { content: '', isCorrect: false, orderIndex: 2 },
    { content: '', isCorrect: false, orderIndex: 3 },
    { content: '', isCorrect: false, orderIndex: 4 },
  ]);

  // Input refs for auto-focus & smooth scrolling
  const techSelectRef = useRef<HTMLSelectElement | null>(null);
  const levelSelectRef = useRef<HTMLSelectElement | null>(null);
  const posSelectRef = useRef<HTMLSelectElement | null>(null);
  const questionInputRef = useRef<HTMLTextAreaElement | null>(null);
  const optionInputRefs = useRef<(HTMLTextAreaElement | null)[]>([]);
  const optionsSectionRef = useRef<HTMLDivElement | null>(null);

  // Auto-resize helper for textareas
  const autoResizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 60)}px`;
  };

  const loadQuestionData = (data: Partial<QuizQuestionItem>) => {
    const tech = data.technology || '';
    setTechnology(tech);
    setLevel(data.level || '');
    setTargetPositions(data.targetPositions || '');
    setQuestionText(data.questionText || '');
    const snippet = parseCodeSnippet(data.codeSnippet, tech || 'JavaScript');
    setCodeLang(snippet.lang || 'javascript');
    setCodeText(snippet.code || '');
    setExplanation(data.explanation || data.answerDetail || data.answerSummary || '');

    if (data.options && data.options.length > 0) {
      const parsed: QuizOptionItem[] = data.options.map((opt, i) => {
        if (typeof opt === 'string') {
          return {
            content: opt,
            isCorrect: data.correctOptionIndex === i,
            orderIndex: i + 1,
          };
        }
        return {
          content: opt.content || '',
          isCorrect: Boolean(opt.isCorrect !== undefined ? opt.isCorrect : data.correctOptionIndex === i),
          orderIndex: opt.orderIndex || i + 1,
        };
      });
      while (parsed.length < 4) {
        parsed.push({ content: '', isCorrect: false, orderIndex: parsed.length + 1 });
      }
      setOptions(parsed);
    }
  };

  // Populate data
  useEffect(() => {
    if (isNew) {
      setTechnology('');
      setLevel('');
      setTargetPositions('');
      setQuestionText('');
      setCodeLang('javascript');
      setCodeText('');
      setExplanation('');
      setOptions([
        { content: '', isCorrect: false, orderIndex: 1 },
        { content: '', isCorrect: false, orderIndex: 2 },
        { content: '', isCorrect: false, orderIndex: 3 },
        { content: '', isCorrect: false, orderIndex: 4 },
      ]);
      setIsLoading(false);
      return;
    }

    // Check location state first (passed from table click)
    const stateQuestion = location.state?.question as QuizQuestionItem | undefined;
    if (stateQuestion) {
      loadQuestionData(stateQuestion);
      setIsLoading(false);
      return;
    }

    // Fetch from API
    if (id && id !== 'new') {
      setIsLoading(true);
      setErrorMessage(null);
      adminLearningService
        .getQuizQuestionById(id)
        .then((res) => {
          if (res.data) {
            loadQuestionData(res.data);
          } else {
            setErrorMessage('Không tìm thấy dữ liệu câu hỏi.');
          }
        })
        .catch(() => {
          // Fallback: search in getQuizQuestions list
          adminLearningService
            .getQuizQuestions({ size: 200 })
            .then((listRes) => {
              const items = listRes.data?.content || [];
              const found = items.find((q) => String(q.id) === String(id));
              if (found) {
                loadQuestionData(found);
              } else {
                setErrorMessage('Không tìm thấy câu hỏi với ID tương ứng.');
              }
            })
            .catch((err) => {
              setErrorMessage(err.message || 'Không thể tải thông tin câu hỏi.');
            });
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [id, isNew, location.state]);

  const lineCount = useMemo(() => {
    if (!codeText) return 2;
    const count = codeText.split('\n').length;
    return Math.max(2, count);
  }, [codeText]);

  const lineNumbers = useMemo(() => {
    return Array.from({ length: lineCount }, (_, i) => i + 1);
  }, [lineCount]);

  const handleCopyCode = () => {
    if (!codeText) return;
    navigator.clipboard.writeText(codeText);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 1500);
  };

  const handleOptionContentChange = (index: number, content: string) => {
    setOptions((prev) => {
      const copy = [...prev];
      copy[index] = { ...copy[index], content };
      return copy;
    });
    if (validationError?.field === 'options' && validationError.optionIndex === index && content.trim()) {
      setValidationError(null);
      setErrorMessage(null);
    }
  };

  const handleSelectCorrectOption = (index: number) => {
    setOptions((prev) =>
      prev.map((opt, i) => ({
        ...opt,
        isCorrect: i === index,
      }))
    );
    if (validationError?.field === 'correctOption') {
      setValidationError(null);
      setErrorMessage(null);
    }
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setValidationError(null);

    // 1. Kiểm tra Công nghệ
    if (!technology.trim()) {
      const err: SingleQuestionValidationError = {
        field: 'technology',
        message: 'Vui lòng chọn công nghệ cho câu hỏi.',
      };
      setValidationError(err);
      setErrorMessage(err.message);
      techSelectRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      techSelectRef.current?.focus();
      return;
    }

    // 2. Kiểm tra Cấp bậc
    if (!level.trim()) {
      const err: SingleQuestionValidationError = {
        field: 'level',
        message: 'Vui lòng chọn cấp bậc cho câu hỏi.',
      };
      setValidationError(err);
      setErrorMessage(err.message);
      levelSelectRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      levelSelectRef.current?.focus();
      return;
    }

    // 3. Kiểm tra Vị trí mục tiêu
    if (!targetPositions.trim()) {
      const err: SingleQuestionValidationError = {
        field: 'targetPositions',
        message: 'Vui lòng chọn vị trí mục tiêu cho câu hỏi.',
      };
      setValidationError(err);
      setErrorMessage(err.message);
      posSelectRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      posSelectRef.current?.focus();
      return;
    }

    // 4. Kiểm tra Nội dung câu hỏi
    if (!questionText.trim()) {
      const err: SingleQuestionValidationError = {
        field: 'questionText',
        message: 'Vui lòng nhập nội dung câu hỏi trắc nghiệm.',
      };
      setValidationError(err);
      setErrorMessage(err.message);
      questionInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      questionInputRef.current?.focus();
      return;
    }

    // 5. Kiểm tra 4 phương án
    const emptyOptIdx = options.findIndex((o) => !o.content.trim());
    if (emptyOptIdx !== -1) {
      const label = OPTION_LABELS[emptyOptIdx] || `${emptyOptIdx + 1}`;
      const err: SingleQuestionValidationError = {
        field: 'options',
        optionIndex: emptyOptIdx,
        message: `Vui lòng nhập nội dung cho phương án ${label}.`,
      };
      setValidationError(err);
      setErrorMessage(err.message);
      const el = optionInputRefs.current[emptyOptIdx];
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
      return;
    }

    // 6. Kiểm tra chọn đáp án đúng
    const correctIndex = options.findIndex((o) => Boolean(o.isCorrect));
    if (correctIndex === -1) {
      const err: SingleQuestionValidationError = {
        field: 'correctOption',
        message: 'Vui lòng click chọn 1 đáp án đúng trong 4 phương án.',
      };
      setValidationError(err);
      setErrorMessage(err.message);
      optionsSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    const finalSnippet = codeText.trim()
      ? serializeCodeSnippet(codeText.trim(), codeLang)
      : undefined;

    setIsSaving(true);
    try {
      const payload: Partial<QuizQuestionItem> = {
        id: isNew ? undefined : id,
        technology,
        level,
        targetPositions,
        questionText: questionText.trim(),
        codeSnippet: finalSnippet,
        explanation: explanation.trim() || undefined,
        answerDetail: explanation.trim() || undefined,
        answerSummary: options[correctIndex]?.content || undefined,
        options: options.map((o) => o.content.trim()),
        correctOptionIndex: correctIndex,
      };

      if (isNew) {
        await adminLearningService.createQuizQuestion(payload);
      } else if (id) {
        await adminLearningService.updateQuizQuestion(id, payload);
      }

      setSuccessMessage(isNew ? 'Đã tạo câu hỏi trắc nghiệm thành công!' : 'Đã cập nhật câu hỏi trắc nghiệm thành công!');
      setTimeout(() => {
        navigate('/quizzes?tab=questions', { state: { tab: 'QUESTIONS' } });
      }, 1000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Không thể lưu câu hỏi. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-24">
      {/* 1. Top Header Card */}
      <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100/80 shadow-2xs">
            <HelpCircle className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 leading-tight">
              {isNew ? 'Soạn câu hỏi trắc nghiệm mới' : 'Chỉnh sửa câu hỏi trắc nghiệm'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Thêm câu hỏi đơn lẻ vào ngân hàng câu hỏi chuyên môn
            </p>
          </div>
        </div>

        {/* Action Buttons in Header */}
        <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => navigate('/quizzes?tab=questions', { state: { tab: 'QUESTIONS' } })}
            className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer shadow-2xs"
          >
            Quay lại
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-xs font-bold text-white transition cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Đang lưu...' : isNew ? 'Tạo câu hỏi' : 'Lưu thay đổi'}</span>
          </button>
        </div>
      </div>

      {/* Alert Messages */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs font-bold text-rose-700 animate-shake shadow-2xs">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs font-bold text-emerald-800 animate-fadeIn shadow-2xs">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMessage} Đang quay về kho câu hỏi...</span>
        </div>
      )}

      {/* Loading state */}
      {isLoading ? (
        <div className="h-64 flex flex-col items-center justify-center gap-3 bg-white rounded-2xl border border-slate-200 p-8">
          <div className="w-8 h-8 animate-spin rounded-full border-3 border-blue-600 border-t-transparent" />
          <p className="text-xs font-semibold text-slate-500">Đang tải thông tin câu hỏi...</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* 2. Metadata Settings Card (3 columns) */}
          <div className="rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
              Phân loại câu hỏi
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Công nghệ */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Công nghệ <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    ref={techSelectRef}
                    value={technology}
                    onChange={(e) => {
                      const newTech = e.target.value;
                      setTechnology(newTech);
                      if (validationError?.field === 'technology' && newTech) {
                        setValidationError(null);
                        setErrorMessage(null);
                      }
                      if (!codeText.trim()) {
                        setCodeLang(detectLanguageFromTopic(newTech));
                      }
                    }}
                    className={`w-full h-11 px-3.5 pr-10 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer ${
                      validationError?.field === 'technology'
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-300'
                    } ${!technology ? 'text-slate-400' : 'text-slate-800'}`}
                  >
                    <option value="" disabled>
                      Chọn công nghệ...
                    </option>
                    {!TECHNOLOGY_OPTIONS.some((o) => o.value === technology) && technology && (
                      <option value={technology}>{technology}</option>
                    )}
                    {TECHNOLOGY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="text-slate-800">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
                {validationError?.field === 'technology' && (
                  <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{validationError.message}</span>
                  </p>
                )}
              </div>

              {/* Cấp bậc */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Cấp bậc <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    ref={levelSelectRef}
                    value={level}
                    onChange={(e) => {
                      const val = e.target.value;
                      setLevel(val);
                      if (validationError?.field === 'level' && val) {
                        setValidationError(null);
                        setErrorMessage(null);
                      }
                    }}
                    className={`w-full h-11 px-3.5 pr-10 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer ${
                      validationError?.field === 'level'
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-300'
                    } ${!level ? 'text-slate-400' : 'text-slate-800'}`}
                  >
                    <option value="" disabled>
                      Chọn cấp bậc...
                    </option>
                    {!LEVEL_OPTIONS.some((o) => o.value === level) && level && (
                      <option value={level}>{level}</option>
                    )}
                    {LEVEL_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="text-slate-800">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
                {validationError?.field === 'level' && (
                  <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{validationError.message}</span>
                  </p>
                )}
              </div>

              {/* Vị trí mục tiêu */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Vị trí mục tiêu <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <select
                    ref={posSelectRef}
                    value={targetPositions}
                    onChange={(e) => {
                      const val = e.target.value;
                      setTargetPositions(val);
                      if (validationError?.field === 'targetPositions' && val) {
                        setValidationError(null);
                        setErrorMessage(null);
                      }
                    }}
                    className={`w-full h-11 px-3.5 pr-10 rounded-xl bg-white border-2 text-xs sm:text-sm font-medium appearance-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer ${
                      validationError?.field === 'targetPositions'
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
                        : 'border-slate-300'
                    } ${!targetPositions ? 'text-slate-400' : 'text-slate-800'}`}
                  >
                    <option value="" disabled>
                      Chọn vị trí mục tiêu...
                    </option>
                    {!POSITION_OPTIONS.some((o) => o.value === targetPositions) && targetPositions && (
                      <option value={targetPositions}>{targetPositions}</option>
                    )}
                    {POSITION_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value} className="text-slate-800">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                </div>
                {validationError?.field === 'targetPositions' && (
                  <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{validationError.message}</span>
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* 3. Main Question Editor Box */}
          <div className="bg-white rounded-2xl border-2 border-blue-200/90 shadow-2xs overflow-hidden">
            <div className="p-5 sm:p-6 space-y-5">
              {/* Question Text */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5">
                  Nội dung câu hỏi <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <textarea
                    rows={3}
                    ref={(el) => {
                      questionInputRef.current = el;
                      autoResizeTextarea(el);
                    }}
                    value={questionText}
                    onChange={(e) => {
                      setQuestionText(e.target.value);
                      autoResizeTextarea(e.currentTarget);
                      if (validationError?.field === 'questionText' && e.target.value.trim()) {
                        setValidationError(null);
                        setErrorMessage(null);
                      }
                    }}
                    maxLength={500}
                    placeholder="Nhập nội dung câu hỏi trắc nghiệm (Bắt buộc)..."
                    className={`w-full p-3.5 pb-6 rounded-xl border-2 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition resize-none min-h-[72px] ${
                      validationError?.field === 'questionText'
                        ? 'border-rose-400 focus:border-rose-500 focus:ring-1 focus:ring-rose-500/20'
                        : 'border-blue-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500'
                    }`}
                  />
                  <div className="absolute right-3.5 bottom-2 text-[10px] text-slate-400 font-mono select-none">
                    {questionText.length}/500
                  </div>
                </div>
                {validationError?.field === 'questionText' && (
                  <p className="text-xs text-rose-600 font-semibold mt-1.5 flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{validationError.message}</span>
                  </p>
                )}
              </div>

              {/* Code Snippet Block */}
              <div>
                <label className="block text-sm font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <Code2 className="w-3.5 h-3.5 text-blue-600" />
                  <span>Đoạn code minh họa </span>
                  <span className="text-slate-400 font-normal text-xs">(tùy chọn)</span>
                </label>

                <div className="relative rounded-xl bg-slate-900 p-3 pt-3 text-xs font-mono overflow-hidden border border-slate-800">
                  {/* Top Bar inside Code Snippet */}
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-mono text-slate-500 select-none">
                      {lineNumbers.length} dòng
                    </span>
                    <div className="flex items-center gap-2">
                      <select
                        value={codeLang}
                        onChange={(e) => setCodeLang(e.target.value)}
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
                      rows={Math.max(3, Math.min(10, lineNumbers.length))}
                      value={codeText}
                      onChange={(e) => {
                        const val = e.target.value;
                        const parsed = parseCodeSnippet(val, codeLang);
                        if (parsed.isJson) {
                          setCodeLang(parsed.lang);
                          setCodeText(parsed.code);
                        } else {
                          setCodeText(val);
                        }
                      }}
                      placeholder="// Nhập đoạn code minh họa..."
                      className="flex-1 bg-transparent text-emerald-300 font-mono text-xs outline-none resize-none leading-5 overflow-y-auto placeholder:text-slate-600"
                    />
                  </div>
                </div>
              </div>

              {/* 4 Options Grid/Stack */}
              <div ref={optionsSectionRef}>
                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-bold text-slate-800">
                      Phương án lựa chọn <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs text-blue-600 font-semibold">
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

                <div className="space-y-2.5">
                  {options.map((opt, optIdx) => {
                    const isCorrect = Boolean(opt.isCorrect);
                    const isOptError =
                      validationError?.field === 'options' &&
                      validationError.optionIndex === optIdx;

                    return (
                      <div key={optIdx} className="space-y-1">
                        <div
                          onClick={() => handleSelectCorrectOption(optIdx)}
                          className={`flex items-start gap-3 p-3.5 rounded-xl border-2 transition cursor-pointer hover:border-blue-500/50 ${
                            isCorrect
                              ? 'border-blue-500 bg-blue-50/50 shadow-2xs'
                              : isOptError
                              ? 'border-rose-400 bg-rose-50/10'
                              : 'border-slate-200 bg-white hover:border-slate-300'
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
                              {isCorrect && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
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
                            {OPTION_LABELS[optIdx]}.
                          </span>

                          {/* Option Input */}
                          <textarea
                            rows={1}
                            value={opt.content}
                            ref={(el) => {
                              optionInputRefs.current[optIdx] = el;
                              autoResizeTextarea(el);
                            }}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              handleOptionContentChange(optIdx, e.target.value);
                              autoResizeTextarea(e.currentTarget);
                            }}
                            maxLength={500}
                            placeholder={`Nội dung đáp án ${OPTION_LABELS[optIdx]}...`}
                            className="flex-1 min-w-0 bg-transparent text-xs font-medium text-slate-900 outline-none overflow-y-auto placeholder:text-slate-400"
                          />

                          {isCorrect && (
                            <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-bold text-blue-700 bg-blue-100/90 px-2 py-0.5 rounded-md uppercase tracking-wider">
                              <CheckCircle2 className="w-3 h-3 text-blue-600" /> Đáp án đúng
                            </span>
                          )}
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
              <div className="rounded-xl border-2 border-orange-200 bg-orange-50/70 p-4 space-y-2">
                <span className="block text-xs font-bold text-orange-900 uppercase tracking-wider flex items-center gap-1.5">
                  Giải thích chi tiết đáp án
                </span>
                <textarea
                  rows={3}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Nhập giải thích chi tiết cho đáp án đúng..."
                  className="w-full p-3 rounded-xl border border-orange-200 bg-white text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-orange-400/20"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sticky Bottom Action Bar */}
      <footer className="sticky bottom-0 bg-white border-t border-slate-200/90 -mx-4 sm:-mx-6 -mb-4 sm:-mb-6 px-4 sm:px-6 py-3 flex items-center justify-between shadow-lg z-20 mt-8 rounded-b-2xl">
        <div className="flex items-center gap-2 text-xs">
          <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
          <span className="font-bold text-slate-900">
            {isNew ? 'Bản nháp câu hỏi mới' : `Đang chỉnh sửa câu hỏi #${id}`}
          </span>
          <span className="text-slate-400 hidden sm:inline">
            — Nhập đầy đủ 4 phương án và chọn 1 đáp án đúng
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/quizzes?tab=questions', { state: { tab: 'QUESTIONS' } })}
            className="h-9 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition cursor-pointer shadow-2xs"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white transition cursor-pointer shadow-xs disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Đang lưu...' : isNew ? 'Tạo câu hỏi' : 'Lưu thay đổi'}</span>
          </button>
        </div>
      </footer>
    </div>
  );
};

export default QuizQuestionDetailPage;
