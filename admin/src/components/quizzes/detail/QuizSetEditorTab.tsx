import React from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Code,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QuizQuestionDetailItem } from '@/types';

interface QuizSetEditorTabProps {
  questions: QuizQuestionDetailItem[];
  onQuestionsChange: (questions: QuizQuestionDetailItem[]) => void;
  onAddNewQuestion: () => void;
}

export const QuizSetEditorTab: React.FC<QuizSetEditorTabProps> = ({
  questions,
  onQuestionsChange,
  onAddNewQuestion,
}) => {
  const handleRemoveQuestion = (index: number) => {
    onQuestionsChange(questions.filter((_, i) => i !== index));
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const copy = [...questions];
    const temp = copy[index - 1];
    copy[index - 1] = copy[index];
    copy[index] = temp;
    onQuestionsChange(copy);
  };

  const handleMoveDown = (index: number) => {
    if (index === questions.length - 1) return;
    const copy = [...questions];
    const temp = copy[index + 1];
    copy[index + 1] = copy[index];
    copy[index] = temp;
    onQuestionsChange(copy);
  };

  const handleQuestionTextChange = (index: number, text: string) => {
    const copy = [...questions];
    copy[index] = { ...copy[index], questionText: text };
    onQuestionsChange(copy);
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
  };

  const handleOptionCorrectChange = (qIndex: number, optIndex: number) => {
    const copy = [...questions];
    const opts = (copy[qIndex].options || []).map((opt, i) => ({
      ...opt,
      isCorrect: i === optIndex,
    }));
    copy[qIndex] = { ...copy[qIndex], options: opts };
    onQuestionsChange(copy);
  };

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-slate-900">
            Danh Sách Câu Hỏi Trắc Nghiệm ({questions.length} câu)
          </h2>
          <p className="text-xs text-slate-500 font-medium">
            Soạn nội dung câu hỏi, đoạn code ví dụ, 4 phương án lựa chọn và lời giải chi tiết.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          onClick={onAddNewQuestion}
          leftIcon={<Plus className="w-4 h-4" />}
          className="bg-purple-600 hover:bg-purple-700 text-xs font-bold shadow-xs"
        >
          Thêm Câu Hỏi
        </Button>
      </div>

      {questions.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white border-2 border-dashed border-slate-300 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto">
            <HelpCircle className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-900">Bộ đề chưa có câu hỏi nào</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Bấm "Thêm Câu Hỏi" hoặc chọn từ kho câu hỏi lẻ để bắt đầu xây dựng đề thi.
          </p>
          <Button
            variant="primary"
            size="sm"
            onClick={onAddNewQuestion}
            leftIcon={<Plus className="w-4 h-4" />}
            className="bg-purple-600 hover:bg-purple-700 text-xs font-bold mt-2"
          >
            Thêm Câu Hỏi Đầu Tiên
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {questions.map((q, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-white border border-slate-200 shadow-xs hover:border-purple-300 transition-all space-y-4 group"
            >
              {/* Question Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-xl bg-purple-100 text-purple-700 font-black text-xs flex items-center justify-center">
                    {idx + 1}
                  </span>
                  <span className="text-xs font-bold text-slate-900">
                    Câu hỏi #{idx + 1}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveUp(idx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition cursor-pointer"
                    title="Di chuyển lên trên"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    disabled={idx === questions.length - 1}
                    onClick={() => handleMoveDown(idx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 disabled:opacity-30 transition cursor-pointer"
                    title="Di chuyển xuống dưới"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleRemoveQuestion(idx)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer ml-1"
                    title="Xóa câu hỏi khỏi đề thi"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Question Text */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nội dung câu hỏi <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={q.questionText}
                  onChange={(e) => handleQuestionTextChange(idx, e.target.value)}
                  placeholder="Nhập nội dung câu hỏi trắc nghiệm..."
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none transition"
                  required
                />
              </div>

              {/* Code Snippet (Optional) */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                  <Code className="w-3 h-3 text-slate-400" /> Đoạn code ví dụ đính kèm (tùy chọn)
                </label>
                <textarea
                  rows={2}
                  value={q.codeSnippet || ''}
                  onChange={(e) => handleCodeSnippetChange(idx, e.target.value)}
                  placeholder="// const result = calculate();"
                  className="w-full p-2.5 rounded-xl border border-slate-200 bg-slate-900 text-emerald-300 font-mono text-xs focus:ring-2 focus:ring-purple-500/20 outline-none transition"
                />
              </div>

              {/* 4 Options */}
              <div className="space-y-2 pt-1">
                <label className="block text-xs font-bold text-slate-700">
                  4 Phương án lựa chọn (Click chọn radio của đáp án ĐÚNG):
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(q.options || []).map((opt, optIdx) => (
                    <div
                      key={optIdx}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border transition-all ${
                        opt.isCorrect
                          ? 'bg-emerald-50/70 border-emerald-300 ring-2 ring-emerald-500/20'
                          : 'bg-slate-50/60 border-slate-200'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`editor-opt-${idx}`}
                        checked={opt.isCorrect}
                        onChange={() => handleOptionCorrectChange(idx, optIdx)}
                        className="w-4 h-4 text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                        title="Chọn phương án này làm đáp án đúng"
                      />
                      <span className="text-xs font-black text-slate-500 w-4">
                        {optionLabels[optIdx]}.
                      </span>
                      <input
                        type="text"
                        value={opt.content}
                        onChange={(e) =>
                          handleOptionContentChange(idx, optIdx, e.target.value)
                        }
                        placeholder={`Phương án ${optionLabels[optIdx]}...`}
                        className="flex-1 bg-white px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium focus:ring-1 focus:ring-purple-500 outline-none"
                        required
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Explanation */}
              <div>
                <label className="block text-[11px] font-bold text-slate-500 mb-1 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-500" /> Giải thích chi tiết đáp án
                </label>
                <input
                  type="text"
                  value={q.explanation || ''}
                  onChange={(e) => handleExplanationChange(idx, e.target.value)}
                  placeholder="Giải thích lý do phương án này là chính xác..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-slate-50/50 text-xs font-medium focus:ring-2 focus:ring-purple-500/20 outline-none transition"
                />
              </div>
            </div>
          ))}

          <Button
            variant="secondary"
            onClick={onAddNewQuestion}
            leftIcon={<Plus className="w-4 h-4" />}
            className="w-full py-3.5 rounded-3xl border-dashed border-2 border-slate-300 hover:border-purple-400 hover:bg-purple-50/50 text-slate-600 font-bold text-xs"
          >
            + Thêm một câu hỏi trắc nghiệm mới vào bộ đề này
          </Button>
        </div>
      )}
    </div>
  );
};
