import React, { useState, useEffect } from 'react';
import { X, Sparkles, Code, HelpCircle, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QuizOptionItem, QuizQuestionItem } from '@/types';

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
  const [codeSnippet, setCodeSnippet] = useState('');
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
        setTechnology(initialData.technology || 'JavaScript');
        setLevel(initialData.level || 'INTERN');
        setTargetPositions(initialData.targetPositions || 'FRONTEND_DEVELOPER');
        setQuestionText(initialData.questionText || '');
        setCodeSnippet(initialData.codeSnippet || initialData.codeExamples || '');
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
        setCodeSnippet('');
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

    setIsSubmitting(true);
    try {
      await onSave({
        id: initialData?.id,
        technology,
        level,
        targetPositions,
        questionText: questionText.trim(),
        codeSnippet: codeSnippet.trim() || undefined,
        codeExamples: codeSnippet.trim() || undefined,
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
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {isEditing ? 'Chỉnh Sửa Câu Hỏi Trắc Nghiệm' : 'Thêm Câu Hỏi Trắc Nghiệm Mới'}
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
                onChange={(e) => setTechnology(e.target.value)}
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
              className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
              required
            />
          </div>

          {/* Code snippet (optional) */}
          <div>
            <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
              <Code className="w-3.5 h-3.5 text-slate-400" /> Đoạn code mẫu / Code Snippet (tùy chọn)
            </label>
            <textarea
              rows={2}
              value={codeSnippet}
              onChange={(e) => setCodeSnippet(e.target.value)}
              placeholder="// Code ví dụ minh họa..."
              className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-900 text-emerald-300 font-mono text-xs focus:ring-2 focus:ring-blue-500/20 outline-none transition"
            />
          </div>

          {/* 4 Options */}
          <div className="space-y-2 pt-1">
            <label className="block text-xs font-bold text-slate-700">
              4 Phương án lựa chọn (Click chọn radio của đáp án ĐÚNG):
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
            className="border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold"
          >
            Hủy bỏ
          </Button>

          <Button
            type="button"
            variant="primary"
            onClick={handleSubmit}
            disabled={isSubmitting}
            className="bg-blue-600 hover:bg-blue-700 text-xs font-bold shadow-md shadow-blue-500/20"
          >
            {isSubmitting ? 'Đang lưu...' : isEditing ? 'Cập Nhật Câu Hỏi' : 'Lưu Câu Hỏi'}
          </Button>
        </div>
      </div>
    </div>
  );
};
