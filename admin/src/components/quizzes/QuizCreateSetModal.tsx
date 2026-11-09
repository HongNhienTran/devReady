import React, { useState } from 'react';
import {
  X,
  Plus,
  Trash2,
  Code,
  Sparkles,
  HelpCircle,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { QuizQuestionDetailItem, QuizSetItem } from '@/types';
import {
  parseCodeSnippet,
  serializeCodeSnippet,
} from '@/utils/codeSnippetUtils';

interface QuizCreateSetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: {
    id?: string;
    title: string;
    topic: string;
    level: string;
    targetPosition: string;
    durationMinutes: number;
    passingScore: number;
    questions: QuizQuestionDetailItem[];
  }) => Promise<void>;
  initialSet?: QuizSetItem | null;
}

const createDefaultQuestion = (index: number): QuizQuestionDetailItem => ({
  questionText: '',
  codeSnippet: '',
  explanation: '',
  questionType: 'SINGLE_CHOICE',
  orderIndex: index,
  options: [
    { content: '', isCorrect: false, orderIndex: 1 },
    { content: '', isCorrect: false, orderIndex: 2 },
    { content: '', isCorrect: false, orderIndex: 3 },
    { content: '', isCorrect: false, orderIndex: 4 },
  ],
});

export const QuizCreateSetModal: React.FC<QuizCreateSetModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialSet,
}) => {
  const isEditing = !!initialSet?.id;

  const [title, setTitle] = useState(initialSet?.title || '');
  const [topic, setTopic] = useState(initialSet?.topic || 'JavaScript');
  const [level, setLevel] = useState(initialSet?.level || 'INTERN');
  const [targetPosition, setTargetPosition] = useState(
    initialSet?.targetPosition || 'FRONTEND_DEVELOPER'
  );
  const [durationMinutes, setDurationMinutes] = useState(
    initialSet?.durationMinutes || 20
  );
  const [passingScore, setPassingScore] = useState(
    initialSet?.passingScore || 70
  );

  const [questions, setQuestions] = useState<QuizQuestionDetailItem[]>(() => {
    if (initialSet?.questions && initialSet.questions.length > 0) {
      return initialSet.questions;
    }
    return [
      createDefaultQuestion(1),
      createDefaultQuestion(2),
      createDefaultQuestion(3),
    ];
  });

  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state when initialSet changes
  React.useEffect(() => {
    if (isOpen) {
      if (initialSet) {
        setTitle(initialSet.title || '');
        setTopic(initialSet.topic || 'JavaScript');
        setLevel(initialSet.level || 'INTERN');
        setTargetPosition(initialSet.targetPosition || 'FRONTEND_DEVELOPER');
        setDurationMinutes(initialSet.durationMinutes || 20);
        setPassingScore(initialSet.passingScore || 70);
        setQuestions(
          initialSet.questions && initialSet.questions.length > 0
            ? initialSet.questions
            : [createDefaultQuestion(1), createDefaultQuestion(2), createDefaultQuestion(3)]
        );
      } else {
        setTitle('');
        setTopic('JavaScript');
        setLevel('INTERN');
        setTargetPosition('FRONTEND_DEVELOPER');
        setDurationMinutes(20);
        setPassingScore(70);
        setQuestions([
          createDefaultQuestion(1),
          createDefaultQuestion(2),
          createDefaultQuestion(3),
        ]);
      }
      setFormError(null);
    }
  }, [isOpen, initialSet]);

  if (!isOpen) return null;

  // Handlers for Question List
  const handleAddQuestion = () => {
    setQuestions((prev) => [...prev, createDefaultQuestion(prev.length + 1)]);
  };

  const handleRemoveQuestion = (idx: number) => {
    if (questions.length <= 1) {
      setFormError('Bộ đề thi cần tối thiểu ít nhất 1 câu hỏi.');
      return;
    }
    setQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleQuestionTextChange = (idx: number, text: string) => {
    setQuestions((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], questionText: text };
      return copy;
    });
  };

  const handleCodeSnippetChange = (idx: number, raw: string) => {
    setQuestions((prev) => {
      const copy = [...prev];
      if (!raw.trim()) {
        copy[idx] = { ...copy[idx], codeSnippet: '' };
      } else {
        const parsed = parseCodeSnippet(raw, topic);
        copy[idx] = {
          ...copy[idx],
          codeSnippet: serializeCodeSnippet(parsed.code, parsed.lang),
        };
      }
      return copy;
    });
  };

  const handleExplanationChange = (idx: number, exp: string) => {
    setQuestions((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], explanation: exp };
      return copy;
    });
  };

  const handleOptionContentChange = (
    qIdx: number,
    optIdx: number,
    content: string
  ) => {
    setQuestions((prev) => {
      const copy = [...prev];
      const opts = [...(copy[qIdx].options || [])];
      opts[optIdx] = { ...opts[optIdx], content };
      copy[qIdx] = { ...copy[qIdx], options: opts };
      return copy;
    });
  };

  const handleOptionCorrectChange = (qIdx: number, optIdx: number) => {
    setQuestions((prev) => {
      const copy = [...prev];
      const opts = (copy[qIdx].options || []).map((opt, i) => ({
        ...opt,
        isCorrect: i === optIdx,
      }));
      copy[qIdx] = { ...copy[qIdx], options: opts };
      return copy;
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!title.trim()) {
      setFormError('Vui lòng nhập tiêu đề bộ đề thi.');
      return;
    }

    if (durationMinutes < 1) {
      setFormError('Thời lượng làm bài phải lớn hơn 0 phút.');
      return;
    }

    // Validate each question
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];
      if (!q.questionText.trim()) {
        setFormError(`Câu hỏi #${i + 1} chưa có nội dung câu hỏi.`);
        return;
      }

      if (!q.options || q.options.length < 2) {
        setFormError(`Câu hỏi #${i + 1} phải có ít nhất 2 phương án lựa chọn.`);
        return;
      }

      const hasEmptyOption = q.options.some((o) => !o.content.trim());
      if (hasEmptyOption) {
        setFormError(`Câu hỏi #${i + 1} có phương án lựa chọn bị để trống.`);
        return;
      }

      const hasCorrect = q.options.some((o) => o.isCorrect);
      if (!hasCorrect) {
        setFormError(`Câu hỏi #${i + 1} chưa chọn đáp án đúng.`);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      await onSave({
        id: initialSet?.id,
        title: title.trim(),
        topic,
        level,
        targetPosition,
        durationMinutes: Number(durationMinutes),
        passingScore: Number(passingScore),
        questions,
      });
      onClose();
    } catch (err: any) {
      setFormError(err.message || 'Không thể lưu bộ đề thi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 shadow-2xs">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">
                {isEditing ? 'Chỉnh Sửa Bộ Đề Thi Trắc Nghiệm' : 'Tạo Bộ Đề Thi Trắc Nghiệm Mới'}
              </h2>
              <p className="text-xs text-slate-500 font-medium">
                Thiết lập thông tin đề thi và cấu hình danh sách câu hỏi trắc nghiệm A/B/C/D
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

        {/* Modal Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {formError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-xs font-bold text-rose-700 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Section 1: Thông tin chung bộ đề */}
          <div className="p-5 rounded-2xl bg-slate-50/60 border border-slate-200 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> 1. Thông tin tổng quan đề thi
            </h3>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tiêu đề bộ đề thi <span className="text-rose-500">*</span>
                </label>
                <Input
                  placeholder="Ví dụ: Đề thi Cú pháp & Phương thức JavaScript Cốt Lõi"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="bg-white font-medium text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {/* Topic */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Công nghệ / Topic
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-white border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition cursor-pointer"
                  >
                    <option value="JavaScript">JavaScript</option>
                    <option value="React">React</option>
                    <option value="TypeScript">TypeScript</option>
                    <option value="Java">Java</option>
                    <option value="Spring">Spring / Spring Boot</option>
                    <option value="Python">Python</option>
                    <option value="DevOps">DevOps / Docker</option>
                    <option value="SQL">SQL & Database</option>
                    <option value="Architecture">Architecture</option>
                  </select>
                </div>

                {/* Level */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Cấp bậc (Level)
                  </label>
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

                {/* Target Position */}
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 mb-1">
                    Vị trí mục tiêu
                  </label>
                  <select
                    value={targetPosition}
                    onChange={(e) => setTargetPosition(e.target.value)}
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

                {/* Duration & Passing score */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Phút
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="180"
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(Number(e.target.value))}
                      className="bg-white text-xs font-bold text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                      Điểm đạt (%)
                    </label>
                    <Input
                      type="number"
                      min="10"
                      max="100"
                      value={passingScore}
                      onChange={(e) => setPassingScore(Number(e.target.value))}
                      className="bg-white text-xs font-bold text-center"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Danh sách câu hỏi trong bộ đề */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
                <HelpCircle className="w-3.5 h-3.5" /> 2. Danh sách câu hỏi trắc nghiệm ({questions.length} câu)
              </h3>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={handleAddQuestion}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                className="h-8 text-xs font-bold border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100"
              >
                Thêm câu hỏi
              </Button>
            </div>

            <div className="space-y-5">
              {questions.map((q, qIdx) => (
                <div
                  key={qIdx}
                  className=" rounded-2xl bg-white border-2 border-slate-200 hover:border-blue-300 transition-all shadow-2xs space-y-3.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-blue-100 text-blue-700">
                      Câu hỏi {qIdx + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleRemoveQuestion(qIdx)}
                      className="text-xs font-semibold text-rose-500 hover:text-rose-700 p-1 rounded-lg hover:bg-rose-50 transition cursor-pointer flex items-center gap-1"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Xóa câu này
                    </button>
                  </div>

                  {/* Question Text */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      Nội dung câu hỏi <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={q.questionText}
                      onChange={(e) => handleQuestionTextChange(qIdx, e.target.value)}
                      placeholder="Nhập nội dung câu hỏi trắc nghiệm..."
                      className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition"
                      required
                    />
                  </div>

                  {/* Code snippet (optional) */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                      <Code className="w-3 h-3 text-slate-400" /> Đoạn code ví dụ đính kèm (tùy chọn)
                    </label>
                    <textarea
                      rows={2}
                      value={parseCodeSnippet(q.codeSnippet, topic).code}
                      onChange={(e) => handleCodeSnippetChange(qIdx, e.target.value)}
                      placeholder="// const result = calculate();"
                      className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-900 text-emerald-300 font-mono text-xs focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                    />
                  </div>

                  {/* 4 Options */}
                  <div className="space-y-2 pt-1">
                    <label className="block text-xs font-bold text-slate-700">
                      4 Phương án lựa chọn (Click radio tròn để chọn đáp án đúng):
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(q.options || []).map((opt, optIdx) => {
                        const optionLabels = ['A', 'B', 'C', 'D'];
                        return (
                          <div
                            key={optIdx}
                            className={`flex items-center gap-2 p-2.5 rounded-xl border transition-all ${opt.isCorrect
                              ? 'bg-emerald-50/60 border-emerald-300 ring-2 ring-emerald-500/20'
                              : 'bg-slate-50 border-slate-200'
                              }`}
                          >
                            <input
                              type="radio"
                              name={`correct-opt-${qIdx}`}
                              checked={opt.isCorrect}
                              onChange={() => handleOptionCorrectChange(qIdx, optIdx)}
                              className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                              title="Chọn làm đáp án đúng"
                            />
                            <span className="text-xs font-black text-slate-500 w-4">
                              {optionLabels[optIdx] || optIdx + 1}.
                            </span>
                            <input
                              type="text"
                              value={opt.content}
                              onChange={(e) =>
                                handleOptionContentChange(qIdx, optIdx, e.target.value)
                              }
                              placeholder={`Nội dung phương án ${optionLabels[optIdx]}...`}
                              className="flex-1 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium focus:ring-1 focus:ring-blue-500 outline-none"
                              required
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Explanation */}
                  <div>
                    <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-500" /> Giải thích đáp án (Hiển thị khi kết thúc bài hoặc luyện tập)
                    </label>
                    <input
                      type="text"
                      value={q.explanation || ''}
                      onChange={(e) => handleExplanationChange(qIdx, e.target.value)}
                      placeholder="Giải thích lý do phương án này là chính xác..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                    />
                  </div>
                </div>
              ))}
            </div>

            <Button
              type="button"
              variant="secondary"
              onClick={handleAddQuestion}
              leftIcon={<Plus className="w-4 h-4" />}
              className="w-full py-3 rounded-2xl border-dashed border-2 border-slate-300 hover:border-blue-400 hover:bg-blue-50/50 text-slate-600 font-bold text-xs"
            >
              + Thêm một câu hỏi trắc nghiệm mới vào bộ đề này
            </Button>
          </div>
        </form>

        {/* Modal Footer */}
        <div className="p-5 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <span className="text-xs font-medium text-slate-500">
            Tổng cộng: <strong>{questions.length}</strong> câu hỏi trắc nghiệm
          </span>

          <div className="flex items-center gap-3">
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
              {isSubmitting ? 'Đang lưu...' : isEditing ? 'Cập Nhật Bộ Đề' : 'Tạo Bộ Đề Thi'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
