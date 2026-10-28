import React, { useState } from 'react';
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Code,
  BookOpen,
  Upload,
  Info,
  HelpCircle,
} from 'lucide-react';
import { QuizQuestionDetailItem } from '@/types';

interface QuizSetEditorTabProps {
  questions: QuizQuestionDetailItem[];
  onQuestionsChange: (questions: QuizQuestionDetailItem[]) => void;
  onAddNewQuestion: () => void;
  onOpenPoolPicker: () => void;
  onOpenImport: () => void;
  durationMinutes: number;
  passingScore: number;
}

export const QuizSetEditorTab: React.FC<QuizSetEditorTabProps> = ({
  questions,
  onQuestionsChange,
  onAddNewQuestion,
  onOpenPoolPicker,
  onOpenImport,
  durationMinutes,
  passingScore,
}) => {
  // Trạng thái câu hỏi đang được chọn / đang chỉnh sửa
  const [activeQuestionIndex, setActiveQuestionIndex] = useState<number>(0);

  const handleRemoveQuestion = (index: number) => {
    onQuestionsChange(questions.filter((_, i) => i !== index));
    if (activeQuestionIndex >= questions.length - 1) {
      setActiveQuestionIndex(Math.max(0, questions.length - 2));
    }
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const copy = [...questions];
    const temp = copy[index - 1];
    copy[index - 1] = copy[index];
    copy[index] = temp;
    onQuestionsChange(copy);
    if (activeQuestionIndex === index) {
      setActiveQuestionIndex(index - 1);
    } else if (activeQuestionIndex === index - 1) {
      setActiveQuestionIndex(index);
    }
  };
  const autoResizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  };
  const handleMoveDown = (index: number) => {
    if (index === questions.length - 1) return;
    const copy = [...questions];
    const temp = copy[index + 1];
    copy[index + 1] = copy[index];
    copy[index] = temp;
    onQuestionsChange(copy);
    if (activeQuestionIndex === index) {
      setActiveQuestionIndex(index + 1);
    } else if (activeQuestionIndex === index + 1) {
      setActiveQuestionIndex(index);
    }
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

  const handleAddNew = () => {
    onAddNewQuestion();
    setActiveQuestionIndex(questions.length);
  };

  const optionLabels = ['A', 'B', 'C', 'D'];

  return (
    <div className="flex flex-col lg:flex-row gap-5 items-start">
      {/* ========================================================= */}
      {/* LEFT COLUMN: LIST OF QUESTIONS */}
      {/* ========================================================= */}
      <div className="flex-1 min-w-0 space-y-4 w-full">
        {questions.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-white border border-blue-200/90 shadow-2xs space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <HelpCircle className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">
              Bộ đề chưa có câu hỏi nào
            </h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Bấm "Thêm câu hỏi" hoặc chọn từ kho câu hỏi lẻ để bắt đầu xây dựng đề thi.
            </p>
            <button
              type="button"
              onClick={handleAddNew}
              className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm câu hỏi đầu tiên</span>
            </button>
          </div>
        ) : (
          questions.map((q, idx) => {
            const isActive = idx === activeQuestionIndex;

            return (
              <div
                key={idx}
                onClick={() => setActiveQuestionIndex(idx)}
                onFocusCapture={() => setActiveQuestionIndex(idx)}
                className={`relative rounded-2xl border bg-white p-5 sm:p-6 shadow-2xs space-y-4 transition-all ${isActive
                  ? 'border-l-4 border-l-blue-600 border-slate-300 shadow-xs'
                  : 'border-l-4 border-l-transparent border-slate-200/90 hover:border-slate-300'
                  }`}
              >
                {/* Question Card Header */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`px-4 py-1 rounded-full font-bold text-xs flex items-center justify-center shrink-0 transition-colors ${isActive
                        ? 'bg-blue-600 text-white shadow-2xs'
                        : 'bg-blue-100 text-blue-600'
                        }`}
                    >
                      Câu hỏi {idx + 1}
                    </span>
                    {isActive && (
                      <span className="hidden sm:inline-flex px-2 py-0.5 rounded-md bg-blue-50 text-blue-600 text-[11px] font-semibold">
                        Đang chỉnh sửa
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveUp(idx);
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition cursor-pointer"
                      title="Di chuyển lên"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === questions.length - 1}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleMoveDown(idx);
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-400 hover:text-slate-700 hover:bg-slate-50 disabled:opacity-30 transition cursor-pointer"
                      title="Di chuyển xuống"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRemoveQuestion(idx);
                      }}
                      className="p-1.5 rounded-lg border border-slate-200 text-rose-500 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer ml-0.5"
                      title="Xóa câu hỏi"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Question Text */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    Nội dung câu hỏi <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <textarea
                      rows={2}
                      value={q.questionText}
                      ref={autoResizeTextarea}
                      onChange={(e) => handleQuestionTextChange(idx, e.target.value)}
                      maxLength={500}
                      placeholder="Nhập nội dung câu hỏi trắc nghiệm..."
                      className="w-full p-3 pb-6 rounded-xl border-2 border-blue-200 bg-white text-xs font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition"
                    />
                    <div className="absolute right-3 bottom-2 text-[10px] text-slate-400 font-mono">
                      {q.questionText?.length || 0} / 500
                    </div>
                  </div>
                </div>

                {/* Code Snippet (Optional) */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <Code className="w-3.5 h-3.5 text-slate-500" />
                    <span>Đoạn code ví dụ đính kèm</span>
                    <span className="text-slate-400 font-normal">(tùy chọn)</span>
                  </label>
                  <div className="rounded-xl bg-slate-900 p-3 pt-2">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-slate-800 text-[10px] font-bold text-slate-300 font-mono">
                        TS
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={q.codeSnippet || ''}
                      ref={autoResizeTextarea}
                      onChange={(e) => handleCodeSnippetChange(idx, e.target.value)}
                      placeholder="// const result = calculate();"
                      className="w-full bg-transparent text-emerald-300 font-mono text-xs outline-none resize-y placeholder:text-slate-600"
                    />
                  </div>
                </div>

                {/* 4 Options Grid */}
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <label className="text-xs font-bold text-slate-800">
                      Phương án lựa chọn
                    </label>
                    <span className="text-xs text-slate-400 font-normal">
                      — chọn một đáp án đúng
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {(q.options || []).map((opt, optIdx) => (
                      <div
                        key={optIdx}
                        onClick={() => handleOptionCorrectChange(idx, optIdx)}
                        className={`flex items-center gap-2.5 p-3 rounded-xl border transition cursor-pointer ${opt.isCorrect
                          ? 'border-2 border-emerald-500 bg-emerald-100/40'
                          : 'border border-slate-200 bg-white hover:border-slate-300'
                          }`}
                      >
                        {/* Radio indicator */}
                        <div
                          className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${opt.isCorrect ? 'border-emerald-600' : 'border-slate-300'
                            }`}
                        >
                          {opt.isCorrect && (
                            <div className="w-2 h-2 rounded-full bg-emerald-600" />
                          )}
                        </div>

                        <span className="text-xs font-bold text-slate-700 shrink-0">
                          {optionLabels[optIdx]}.
                        </span>
                        <textarea
                          rows={3}
                          value={opt.content}
                          ref={autoResizeTextarea}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) =>
                            handleOptionContentChange(idx, optIdx, e.target.value)
                          }
                          maxLength={500}
                          placeholder={`Phương án ${optionLabels[optIdx]}...`}
                          className="flex-1 min-w-0 field-sizing-content resize-none overflow-hidden bg-transparent text-xs font-medium text-slate-800 outline-none placeholder:text-slate-400"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Explanation */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5 flex items-center gap-1.5">
                    <span>Giải thích chi tiết đáp án</span>
                  </label>
                  <textarea
                    rows={2}
                    ref={autoResizeTextarea}
                    value={q.explanation || ''}
                    onChange={(e) => handleExplanationChange(idx, e.target.value)}

                    className="w-full p-3 rounded-xl border-2 border-orange-200 bg-orange-100 field-sizing-content resize-none overflow-hidden text-xs font-medium text-slate-800 outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ========================================================= */}
      {/* RIGHT COLUMN: TOOLS & OVERVIEW CARDS */}
      {/* ========================================================= */}
      <div className="w-full lg:w-72 xl:w-80 shrink-0 space-y-4 lg:sticky lg:top-4">
        {/* Card 1: Công cụ câu hỏi */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-3">
          <div>
            <h3 className="font-bold text-slate-900 text-sm">Công cụ câu hỏi</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Thêm hoặc lấy câu hỏi từ nguồn khác.
            </p>
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="button"
              onClick={handleAddNew}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm câu hỏi</span>
            </button>

            <button
              type="button"
              onClick={onOpenPoolPicker}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
            >
              <BookOpen className="w-4 h-4 text-slate-600" />
              <span>Chọn từ kho</span>
            </button>

            <button
              type="button"
              onClick={onOpenImport}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
            >
              <Upload className="w-4 h-4 text-slate-600" />
              <span>Nhập file</span>
            </button>
          </div>

          <p className="text-[11px] text-slate-400 pt-1">
            Các thao tác này không thay đổi nội dung đã lưu.
          </p>
        </div>

        {/* Card 2: Tổng quan bộ đề */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs">
          <h3 className="font-bold text-slate-900 text-sm mb-3">
            Tổng quan bộ đề
          </h3>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Số lượng câu hỏi</span>
              <span className="font-bold text-slate-900">
                {questions.length} câu
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Thời gian làm bài</span>
              <span className="font-bold text-slate-900">
                {durationMinutes} phút
              </span>
            </div>
            <div className="flex items-center justify-between py-2.5">
              <span className="text-slate-500">Điểm đạt yêu cầu</span>
              <span className="font-bold text-slate-900">
                {passingScore}%
              </span>
            </div>
          </div>
        </div>

        {/* Card 3: Gợi ý khi soạn đề */}
        <div className="rounded-2xl border border-blue-100/90 bg-blue-50/70 p-4 shadow-2xs">
          <div className="flex items-center gap-1.5 text-xs font-bold text-blue-900">
            <Info className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            <span>Gợi ý khi soạn đề</span>
          </div>
          <p className="text-xs text-blue-700 mt-1 leading-relaxed font-normal">
            Chọn đáp án đúng và kiểm tra giải thích trước khi lưu thay đổi.
          </p>
        </div>
      </div>
    </div>
  );
};
