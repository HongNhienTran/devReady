import React, { useState, useMemo } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Sparkles,
  CheckCircle2,
  Clock,
  Eye,
  Code2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QuizQuestionDetailItem } from '@/types';
import { parseCodeSnippet } from '@/utils/codeSnippet';

interface QuizSetPreviewTabProps {
  title?: string;
  topic?: string;
  durationMinutes: number;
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
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      {/* Top Banner */}
      <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Eye className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-bold text-blue-900">
            Chế độ xem trước trải nghiệm của Ứng viên (Preview Mode)
          </span>
        </div>
        <span className="text-xs font-semibold text-blue-700">
          Câu {currentIndex + 1} / {questions.length}
        </span>
      </div>

      {/* Main Question Card Preview */}
      <div className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        {/* Question Header */}
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 text-xs font-black">
            Câu #{currentIndex + 1}
          </span>
          <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> Thời lượng đề: {durationMinutes} phút
          </span>
        </div>

        {/* Question Content */}
        <div className="space-y-3">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
            {currentQ.questionText || 'Chưa nhập nội dung câu hỏi'}
          </h3>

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

            let cardStyle = 'bg-slate-50 border-slate-200 text-slate-800 hover:bg-slate-100';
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
                  <span className="w-6 h-6 rounded-full bg-white border border-slate-200 text-slate-700 font-black text-xs flex items-center justify-center shrink-0">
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
            leftIcon={<Sparkles className="w-3.5 h-3.5 text-amber-500" />}
            className="text-xs font-bold"
          >
            {showAnswer ? 'Ẩn Lời Giải' : 'Hiện Đáp Án & Lời Giải'}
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
            <p className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Giải thích chi tiết:
            </p>
            <p className="text-xs text-amber-800 leading-relaxed whitespace-pre-line">
              {currentQ.explanation}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
