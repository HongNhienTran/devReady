import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  Save,
  HelpCircle,
  Code2,
  Sparkles,
  Check,
  Copy,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react';
import { adminLearningService } from '@/services/adminLearningService';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { QuizOptionItem, QuizQuestionItem } from '@/types';
import {
  parseCodeSnippet,
  serializeCodeSnippet,
  SUPPORTED_CODE_LANGUAGES,
  detectLanguageFromTopic,
} from '@/utils/codeSnippetUtils';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export const QuizQuestionDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const isNew = id === 'new';

  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isCopied, setIsCopied] = useState(false);

  // Form states
  const [technology, setTechnology] = useState('JavaScript');
  const [level, setLevel] = useState('INTERN');
  const [targetPositions, setTargetPositions] = useState('FRONTEND_DEVELOPER');
  const [questionText, setQuestionText] = useState('');
  const [codeLang, setCodeLang] = useState('ts');
  const [codeText, setCodeText] = useState('');
  const [explanation, setExplanation] = useState('');

  const [options, setOptions] = useState<QuizOptionItem[]>([
    { content: '', isCorrect: true, orderIndex: 1 },
    { content: '', isCorrect: false, orderIndex: 2 },
    { content: '', isCorrect: false, orderIndex: 3 },
    { content: '', isCorrect: false, orderIndex: 4 },
  ]);

  const questionInputRef = useRef<HTMLTextAreaElement | null>(null);

  // Auto-resize helper
  const autoResizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(el.scrollHeight, 60)}px`;
  };

  // Populate data
  useEffect(() => {
    if (isNew) {
      setTechnology('JavaScript');
      setLevel('INTERN');
      setTargetPositions('FRONTEND_DEVELOPER');
      setQuestionText('');
      setCodeLang('js');
      setCodeText('');
      setExplanation('');
      setOptions([
        { content: '', isCorrect: true, orderIndex: 1 },
        { content: '', isCorrect: false, orderIndex: 2 },
        { content: '', isCorrect: false, orderIndex: 3 },
        { content: '', isCorrect: false, orderIndex: 4 },
      ]);
      setIsLoading(false);
      return;
    }

    // Check location state first
    const stateQuestion = location.state?.question as QuizQuestionItem | undefined;
    if (stateQuestion) {
      loadQuestionData(stateQuestion);
      setIsLoading(false);
      return;
    }

    // Fetch from API
    if (id) {
      setIsLoading(true);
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
          // Fallback: search in getQuizQuestions
          adminLearningService
            .getQuizQuestions({ size: 100 })
            .then((listRes) => {
              const found = listRes.data?.content?.find((q) => q.id === id);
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

  const loadQuestionData = (data: Partial<QuizQuestionItem>) => {
    const tech = data.technology || 'JavaScript';
    setTechnology(tech);
    setLevel(data.level || 'INTERN');
    setTargetPositions(data.targetPositions || 'FRONTEND_DEVELOPER');
    setQuestionText(data.questionText || '');
    const snippet = parseCodeSnippet(data.codeSnippet, tech);
    setCodeLang(snippet.lang);
    setCodeText(snippet.code);
    setExplanation(data.explanation || data.answerDetail || data.answerSummary || '');

    if (data.options && data.options.length > 0) {
      const parsed = data.options.map((opt, i) => {
        if (typeof opt === 'string') {
          return {
            content: opt,
            isCorrect: data.correctOptionIndex === i,
            orderIndex: i + 1,
          };
        }
        return opt as QuizOptionItem;
      });
      setOptions(parsed);
    }
  };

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
  };

  const handleSelectCorrectOption = (index: number) => {
    setOptions((prev) =>
      prev.map((opt, i) => ({
        ...opt,
        isCorrect: i === index,
      }))
    );
  };

  const handleSave = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!questionText.trim()) {
      setErrorMessage('Vui lòng nhập nội dung câu hỏi.');
      questionInputRef.current?.focus();
      return;
    }

    const hasEmptyOption = options.some((o) => !o.content.trim());
    if (hasEmptyOption) {
      setErrorMessage('Vui lòng điền đầy đủ nội dung cho tất cả 4 phương án lựa chọn.');
      return;
    }

    const correctIndex = options.findIndex((o) => o.isCorrect);
    if (correctIndex === -1) {
      setErrorMessage('Vui lòng click chọn 1 đáp án đúng trong 4 phương án.');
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
        options: options.map((o) => o.content),
        correctOptionIndex: correctIndex,
      };

      if (isNew) {
        await adminLearningService.createQuizQuestion(payload);
      } else if (id) {
        await adminLearningService.updateQuizQuestion(id, payload);
      }

      setSuccessMessage('Đã lưu câu hỏi trắc nghiệm thành công!');
      setTimeout(() => {
        navigate('/quizzes');
      }, 1200);
    } catch (err: any) {
      setErrorMessage(err.message || 'Không thể lưu câu hỏi. Vui lòng thử lại.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-5 animate-fadeIn pb-16">
      {/* 1. Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-4 bg-white/50 backdrop-blur-xs p-4 sm:p-5 rounded-2xl border">
        <div className="space-y-1">
          <h1 className="text-lg sm:text-xl font-black text-slate-900 flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 shadow-2xs">
              <HelpCircle className="w-5 h-5" />
            </div>
            <span>{isNew ? 'Soạn Câu Hỏi Trắc Nghiệm Mới' : 'Chi Tiết & Chỉnh Sửa Câu Hỏi'}</span>
          </h1>
          <p className="text-xs text-slate-500">
            Màn hình soạn thảo chuyên sâu cho câu hỏi phỏng vấn trắc nghiệm IT
          </p>
        </div>

        {/* Top Actions */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <Button
            type="button"
            variant="secondary"
            onClick={() => navigate('/quizzes')}
            className="border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold cursor-pointer"
          >
            Hủy bỏ
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={handleSave}
            disabled={isSaving}
            className="bg-blue-600 hover:bg-blue-700 text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Đang lưu...' : isNew ? 'Tạo Câu Hỏi' : 'Cập Nhật Câu Hỏi'}</span>
          </Button>
        </div>
      </div>

      {/* Alert Messages */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs font-bold text-rose-700 animate-shake">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center gap-3 text-xs font-bold text-emerald-800 animate-fadeIn">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{successMessage} Đang chuyển hướng về danh sách...</span>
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
          <Card className="p-5 bg-white border-slate-200 shadow-2xs space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
              Phân loại câu hỏi
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Công nghệ</label>
                <select
                  value={technology}
                  onChange={(e) => {
                    const newTech = e.target.value;
                    setTechnology(newTech);
                    if (!codeText.trim()) {
                      setCodeLang(detectLanguageFromTopic(newTech));
                    }
                  }}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
                >
                  <option value="JavaScript">JavaScript</option>
                  <option value="React">React</option>
                  <option value="TypeScript">TypeScript</option>
                  <option value="Java">Java</option>
                  <option value="Spring">Spring Boot</option>
                  <option value="Python">Python</option>
                  <option value="DevOps">DevOps / Docker</option>
                  <option value="SQL">SQL & Database</option>
                  <option value="Architecture">Architecture</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Cấp bậc</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
                >
                  <option value="INTERN">Intern</option>
                  <option value="FRESHER">Fresher</option>
                  <option value="JUNIOR">Junior</option>
                  <option value="MIDDLE">Middle</option>
                  <option value="SENIOR">Senior</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Vị trí mục tiêu</label>
                <select
                  value={targetPositions}
                  onChange={(e) => setTargetPositions(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
                >
                  <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
                  <option value="BACKEND_DEVELOPER">Backend Developer</option>
                  <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
                  <option value="DEVOPS_ENGINEER">DevOps Engineer</option>
                  <option value="MOBILE_DEVELOPER">Mobile Developer</option>
                  <option value="QA_QC_ENGINEER">QA / QC Engineer</option>
                </select>
              </div>
            </div>
          </Card>

          {/* 3. Main Question Editor Box (Styled like QuizSetEditorTab) */}
          <div className="bg-white rounded-2xl border-2 border-blue-200/90 shadow-2xs overflow-hidden">
            {/* Top Header */}
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
              <div className="inline-flex items-center px-3.5 py-1 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs border border-blue-100 shadow-2xs">
                Soạn Thảo Chi Tiết
              </div>

              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-white text-slate-700 border border-slate-200">
                  {technology}
                </span>
                <span className="px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-white text-slate-600 border border-slate-200">
                  {level}
                </span>
              </div>
            </div>

            {/* Form inputs */}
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
                    }}
                    maxLength={500}
                    placeholder="Nhập nội dung câu hỏi trắc nghiệm (Bắt buộc)..."
                    className="w-full p-3.5 pb-6 rounded-xl border-2 border-blue-200 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 outline-none transition resize-none min-h-[72px]"
                    required
                  />
                  <div className="absolute right-3.5 bottom-2 text-[10px] text-slate-400 font-mono select-none">
                    {questionText.length}/500
                  </div>
                </div>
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
              <div>
                <div className="flex items-center justify-between mb-2 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <label className="text-sm font-bold text-slate-800">
                      4 Phương án lựa chọn <span className="text-rose-500">*</span>
                    </label>
                    <span className="text-xs text-blue-600 font-semibold">
                      (Click chọn nút tròn của đáp án ĐÚNG)
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {options.map((opt, optIdx) => {
                    const isCorrect = Boolean(opt.isCorrect);
                    return (
                      <div
                        key={optIdx}
                        onClick={() => handleSelectCorrectOption(optIdx)}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border-2 transition cursor-pointer hover:border-blue-500/50 ${
                          isCorrect
                            ? 'border-blue-500 bg-blue-50/50 shadow-2xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        {/* Radio indicator */}
                        <div className="pt-0.5">
                          <input
                            type="radio"
                            name="correct-option-detail"
                            checked={isCorrect}
                            onChange={() => handleSelectCorrectOption(optIdx)}
                            className="w-4 h-4 text-blue-600 focus:ring-blue-500 cursor-pointer"
                            title="Chọn phương án này làm đáp án đúng"
                          />
                        </div>

                        {/* Option Letter (A., B., C., D.) */}
                        <span
                          className={`text-xs font-bold pt-0.5 shrink-0 ${
                            isCorrect ? 'text-blue-700' : 'text-slate-700'
                          }`}
                        >
                          {OPTION_LABELS[optIdx]}.
                        </span>

                        {/* Option Input */}
                        <textarea
                          rows={1}
                          value={opt.content}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleOptionContentChange(optIdx, e.target.value)}
                          maxLength={500}
                          placeholder={`Nội dung đáp án ${OPTION_LABELS[optIdx]}...`}
                          className="flex-1 min-w-0 bg-transparent text-xs font-medium text-slate-900 outline-none overflow-y-auto placeholder:text-slate-400"
                        />

                        {isCorrect && (
                          <span className="shrink-0 inline-flex items-center gap-1 text-[10px] font-black text-emerald-700 bg-emerald-100/90 px-2 py-0.5 rounded-md uppercase tracking-wider">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Đáp án đúng
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Collapsible Explanation Section */}
              <div className="rounded-xl border-2 border-orange-200 bg-orange-50/70 p-4 space-y-2">
                <span className="block text-xs font-bold text-orange-900 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Giải thích chi tiết đáp án
                </span>
                <textarea
                  rows={3}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Giải thích lý do vì sao đáp án trên là chính xác (giúp ứng viên học tập hiệu quả)..."
                  className="w-full p-3 rounded-xl border border-orange-200 bg-white text-xs font-medium text-slate-800 placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-orange-400/20"
                />
              </div>
            </div>

            {/* Bottom Actions Footer */}
            <div className="px-5 py-4 border-t border-slate-100 bg-slate-50/70 flex items-center justify-between">
              <Button
                type="button"
                variant="secondary"
                onClick={() => navigate('/quizzes')}
                className="border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold cursor-pointer"
              >
                Hủy bỏ
              </Button>

              <Button
                type="button"
                variant="primary"
                onClick={handleSave}
                disabled={isSaving}
                className="bg-blue-600 hover:bg-blue-700 text-xs font-bold shadow-md shadow-blue-500/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Đang lưu...' : isNew ? 'Tạo Câu Hỏi' : 'Lưu Thay Đổi'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default QuizQuestionDetailPage;

