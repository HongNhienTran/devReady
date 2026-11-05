import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  CheckCircle2,
  Clock,
  Code2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QuizQuestionDetailItem } from '@/types';
import { parseCodeSnippet } from '@/utils/codeSnippetUtils';

interface QuizSetPreviewTabProps {
  title?: string;
  topic?: string;
  durationMinutes?: number | '';
  questions: QuizQuestionDetailItem[];
}

export const QuizSetPreviewTab: React.FC<QuizSetPreviewTabProps> = ({
  topic,
  durationMinutes,
  questions,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOptionIndex, setSelectedOptionIndex] = useState<number | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);

  const currentQ = questions[currentIndex] || {};

  const currentSnippet = useMemo(() => {
    return parseCodeSnippet(currentQ.codeSnippet, topic);
  }, [currentQ.codeSnippet, topic]);

  if (questions.length === 0) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center rounded-3xl bg-white border border-slate-200 space-y-3 mt-6">
        <HelpCircle className="w-8 h-8 text-slate-400 mx-auto" />
        <h3 className="text-sm font-bold text-slate-800">Chưa có câu hỏi nào để xem trước</h3>
        <p className="text-xs text-slate-500">
          Hãy chuyển sang tab "Soạn Câu Hỏi" để thêm nội dung vào bộ đề này.
        </p>
      </div>
    );
  }

  const optionLabels = ['A', 'B', 'C', 'D'];

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOptionIndex(null);
      setShowAnswer(false);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
      setSelectedOptionIndex(null);
      setShowAnswer(false);
    }
  };

  return (
    <div className="w-full max-w-6xl mx-auto p-4 sm:p-6 space-y-5">

      {/* 2-Column Grid: Left (Question list) & Right (Question Card) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Cột bên trái: Danh sách số thứ tự các câu (các ô vuông nhỏ, border-2, border-blue) */}
        <div className="lg:col-span-3 xl:col-span-3 rounded-2xl sm:rounded-3xl bg-white border-2 border-blue-200 shadow-sm p-4 sm:p-5 space-y-4 lg:sticky lg:top-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">

              <h4 className="text-xs sm:text-sm font-bold text-slate-900">
                Danh sách câu hỏi
              </h4>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {questions.length} câu
            </span>
          </div>

          {/* Grid các ô vuông nhỏ hiển thị số thứ tự câu */}
          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-5 gap-2 max-h-[500px] overflow-y-auto p-0.5">
            {questions.map((_, idx) => {
              const isActive = currentIndex === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setCurrentIndex(idx);
                    setSelectedOptionIndex(null);
                    setShowAnswer(false);
                  }}
                  className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl border-2 flex items-center justify-center text-xs font-bold transition-all cursor-pointer ${isActive
                    ? 'border-blue-600 bg-blue-600 text-white shadow-xs ring-2 ring-blue-200'
                    : 'border-blue-500 bg-white text-blue-600 hover:bg-blue-50 hover:border-blue-600'
                    }`}
                  title={`Xem câu ${idx + 1}`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cột bên phải: Main Question Card Preview */}
        <div className="lg:col-span-8 xl:col-span-9 p-2 sm:p-4 rounded-3xl bg-white border-2 border-blue-200 shadow-sm space-y-6">
          {/* Question Header */}
          <div className="flex items-center justify-between">
            <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-black">
              Câu {currentIndex + 1}
            </span>
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Thời lượng đề: {durationMinutes ? `${durationMinutes} phút` : '--'}
            </span>
          </div>

          {/* Question Content */}
          <div className="space-y-2">
            <h4 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
              {currentQ.questionText || 'Chưa nhập nội dung câu hỏi'}
            </h4>

            {currentSnippet.code && (
              <div className="rounded-2xl bg-slate-900 overflow-hidden border border-slate-800">
                <div className="flex items-center justify-between px-3.5 py-1.5 bg-slate-800/80 border-b border-slate-800">
                  <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Code2 className="w-3 h-3 text-blue-400" />
                    {currentSnippet.lang}
                  </span>
                </div>
                <pre className="p-4 text-emerald-300 font-mono text-xs overflow-x-auto leading-relaxed">
                  <code>{currentSnippet.code}</code>
                </pre>
              </div>
            )}
          </div>

          {/* Options */}
          <div className="space-y-2.5">
            {(currentQ.options || []).map((opt, optIdx) => {
              const isSelected = selectedOptionIndex === optIdx;
              const isCorrect = opt.isCorrect;

              let cardStyle = 'bg-slate-50 border-2 border-slate-200 text-slate-800 hover:bg-blue-100';
              if (showAnswer) {
                if (isCorrect) {
                  cardStyle = 'bg-emerald-50 border-emerald-400 text-emerald-950 font-bold ring-2 ring-emerald-500/20';
                } else if (isSelected && !isCorrect) {
                  cardStyle = 'bg-rose-50 border-rose-400 text-rose-950';
                }
              } else if (isSelected) {
                cardStyle = 'bg-blue-50 border-blue-400 text-blue-950 font-bold ring-2 ring-blue-500/20';
              }

              return (
                <div
                  key={optIdx}
                  onClick={() => setSelectedOptionIndex(optIdx)}
                  className={`p-3.5 rounded-2xl border text-xs font-medium flex items-center justify-between transition-all cursor-pointer ${cardStyle}`}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6  text-slate-700 font-black text-xs flex items-center justify-center shrink-0">
                      {optionLabels[optIdx]}
                    </span>
                    <span>{opt.content || `Phương án ${optionLabels[optIdx]}`}</span>
                  </div>

                  {showAnswer && isCorrect && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-600">
                      <CheckCircle2 className="w-4 h-4" /> Đáp án đúng
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Action Reveal */}
          <div className="pt-2 flex items-center justify-between border-t border-slate-100">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setShowAnswer(!showAnswer)}
              className="text-xs font-bold !bg-orange-300  border-2 !border-orange-100"
            >
              {showAnswer ? 'Ẩn lời giải' : 'Hiện đáp án & lời giải'}
            </Button>

            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={currentIndex === 0}
                onClick={handlePrev}
                leftIcon={<ChevronLeft className="w-4 h-4" />}
                className="text-xs font-bold"
              >
                Câu trước
              </Button>
              <Button
                variant="secondary"
                size="sm"
                disabled={currentIndex === questions.length - 1}
                onClick={handleNext}
                rightIcon={<ChevronRight className="w-4 h-4" />}
                className="text-xs font-bold"
              >
                Câu sau
              </Button>
            </div>
          </div>

          {/* Explanation Card */}
          {showAnswer && currentQ.explanation && (
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-1 animate-fadeIn">

              <p className="text-xs text-amber-800 leading-relaxed whitespace-pre-line">
                {currentQ.explanation}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
