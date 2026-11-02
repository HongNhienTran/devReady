import React, { useState, useEffect } from 'react';
import { X, Sparkles, Code, HelpCircle, AlertCircle, Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QuizOptionItem, QuizQuestionItem } from '@/types';
import {
  parseCodeSnippet,
  serializeCodeSnippet,
  SUPPORTED_CODE_LANGUAGES,
  detectLanguageFromTopic,
} from '@/utils/codeSnippetUtils';

interface QuizSingleQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: Partial<QuizQuestionItem>) => Promise<void>;
  initialData?: Partial<QuizQuestionItem> | null;
}

export const QuizSingleQuestionModal: React.FC<QuizSingleQuestionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const isEditing = !!initialData?.id;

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

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        const tech = initialData.technology || 'JavaScript';
        setTechnology(tech);
        setLevel(initialData.level || 'INTERN');
        setTargetPositions(initialData.targetPositions || 'FRONTEND_DEVELOPER');
        setQuestionText(initialData.questionText || '');
        const snippet = parseCodeSnippet(initialData.codeSnippet, tech);
        setCodeLang(snippet.lang);
        setCodeText(snippet.code);
        setExplanation(initialData.explanation || initialData.answerDetail || initialData.answerSummary || '');

        if (initialData.options && initialData.options.length > 0) {
          const parsed = initialData.options.map((opt, i) => {
            if (typeof opt === 'string') {
              return {
                content: opt,
                isCorrect: initialData.correctOptionIndex === i,
                orderIndex: i + 1,
              };
            }
            return opt;
          });
          setOptions(parsed);
        } else {
          setOptions([
            { content: '', isCorrect: true, orderIndex: 1 },
            { content: '', isCorrect: false, orderIndex: 2 },
            { content: '', isCorrect: false, orderIndex: 3 },
            { content: '', isCorrect: false, orderIndex: 4 },
          ]);
        }
      } else {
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
      }
      setFormError(null);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!questionText.trim()) {
      setFormError('Vui lòng nhập nội dung câu hỏi.');
      return;
    }

    const hasEmptyOption = options.some((o) => !o.content.trim());
    if (hasEmptyOption) {
      setFormError('Vui lòng điền đầy đủ nội dung cho tất cả 4 phương án lựa chọn.');
      return;
    }

    const correctIndex = options.findIndex((o) => o.isCorrect);
    if (correctIndex === -1) {
      setFormError('Vui lòng chọn 1 đáp án đúng bằng nút radio.');
      return;
    }

    const finalSnippet = codeText.trim()
      ? serializeCodeSnippet(codeText.trim(), codeLang)
      : undefined;

    setIsSubmitting(true);
    try {
      await onSave({
        id: initialData?.id,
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
      });
      onClose();
    } catch (err: any) {
      setFormError(err.message || 'Không thể lưu câu hỏi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-2xs">
              {isEditing ? <Edit3 className="w-5 h-5" /> : <HelpCircle className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {isEditing ? 'Chi Tiết & Chỉnh Sửa Câu Hỏi' : 'Thêm Câu Hỏi Trắc Nghiệm Mới'}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Ngân hàng câu hỏi đơn lẻ để tái sử dụng và luyện tập phỏng vấn IT
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {formError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs font-bold text-rose-700 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Meta select grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Công nghệ</label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Cấp bậc</label>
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
              <label className="block text-xs font-bold text-slate-700 mb-1">Vị trí mục tiêu</label>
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

          {/* Question Text */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Nội dung câu hỏi <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Nhập nội dung câu hỏi trắc nghiệm..."
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition leading-relaxed"
              required
            />
          </div>

          {/* Code snippet (optional) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
                <Code className="w-3.5 h-3.5 text-blue-600" /> Đoạn code mẫu / Code Snippet (tùy chọn)
              </label>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-slate-400 font-semibold">Ngôn ngữ:</span>
                <select
                  value={codeLang}
                  onChange={(e) => setCodeLang(e.target.value)}
                  className="px-2 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-slate-700 text-[11px] font-semibold outline-none focus:border-blue-500 cursor-pointer"
                >
                  {SUPPORTED_CODE_LANGUAGES.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <textarea
              rows={3}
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
              placeholder="// Nhập code ví dụ minh họa..."
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-900 text-emerald-300 font-mono text-xs focus:ring-2 focus:ring-blue-500/20 outline-none transition"
            />
          </div>

          {/* 4 Options */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-bold text-slate-700">
              4 Phương án lựa chọn (Click chọn nút tròn của đáp án ĐÚNG):
            </label>
            <div className="space-y-2">
              {options.map((opt, i) => (
                <div
                  key={i}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border transition-all ${
                    opt.isCorrect
                      ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20'
                      : 'bg-slate-50/60 border-slate-200'
                  }`}
                >
                  <input
                    type="radio"
                    name="single-correct-option"
                    checked={opt.isCorrect}
                    onChange={() => handleSelectCorrectOption(i)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                    title="Chọn phương án này làm đáp án đúng"
                  />
                  <span className="text-xs font-black text-slate-600 w-5">
                    {optionLabels[i]}.
                  </span>
                  <input
                    type="text"
                    value={opt.content}
                    onChange={(e) => handleOptionContentChange(i, e.target.value)}
                    placeholder={`Nội dung đáp án ${optionLabels[i]}...`}
                    className="flex-1 bg-white px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium focus:ring-1 focus:ring-blue-500 outline-none"
                    required
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Explanation */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Giải thích chi tiết đáp án
            </label>
            <textarea
              rows={2}
              value={explanation}
              onChange={(e) => setExplanation(e.target.value)}
              placeholder="Giải thích lý do đáp án được chọn là chính xác..."
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition"
            />
          </div>
        </form>

        {/* Footer */}
        <div className="p-5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold cursor-pointer"
          >
            Hủy bỏ
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 text-xs font-bold shadow-md shadow-blue-500/20 cursor-pointer"
          >
            {isSubmitting ? 'Đang lưu...' : isEditing ? 'Cập Nhật Câu Hỏi' : 'Lưu Câu Hỏi'}
          </Button>
        </div>
      </div>
    </div>
  );
};
