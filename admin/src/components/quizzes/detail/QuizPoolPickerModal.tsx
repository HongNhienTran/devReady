import React, { useState, useEffect } from 'react';
import {
  X,
  Search,
  Library,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { adminLearningService } from '@/services/adminLearningService';
import { QuizOptionItem, QuizQuestionDetailItem, QuizQuestionItem } from '@/types';

interface QuizPoolPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddQuestions: (questions: QuizQuestionDetailItem[]) => void;
  currentTopic?: string;
}

export const QuizPoolPickerModal: React.FC<QuizPoolPickerModalProps> = ({
  isOpen,
  onClose,
  onAddQuestions,
  currentTopic,
}) => {
  const [questions, setQuestions] = useState<QuizQuestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState(currentTopic || 'ALL');
  const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (isOpen) {
      loadQuestions();
      setSelectedIds({});
    }
  }, [isOpen, selectedTech]);

  const loadQuestions = async () => {
    setIsLoading(true);
    try {
      const res = await adminLearningService.getQuizQuestions({
        page: 0,
        size: 50,
        tech: selectedTech === 'ALL' ? undefined : selectedTech,
      });
      if (res.data) {
        setQuestions(res.data.content || res.data.items || []);
      }
    } catch (e) {
      console.error('Failed to load pool questions:', e);
      setQuestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleConfirm = () => {
    const selectedList = questions.filter((q) => selectedIds[q.id]);
    if (selectedList.length === 0) return;

    const transformed: QuizQuestionDetailItem[] = selectedList.map((q, idx) => {
      let optionsList: QuizOptionItem[] = [];
      if (q.options && q.options.length > 0) {
        optionsList = q.options.map((opt, i) => {
          if (typeof opt === 'string') {
            return {
              content: opt,
              isCorrect: q.correctOptionIndex === i,
              orderIndex: i + 1,
            };
          }
          return opt as QuizOptionItem;
        });
      } else {
        optionsList = [
          { content: 'Phương án A', isCorrect: true, orderIndex: 1 },
          { content: 'Phương án B', isCorrect: false, orderIndex: 2 },
          { content: 'Phương án C', isCorrect: false, orderIndex: 3 },
          { content: 'Phương án D', isCorrect: false, orderIndex: 4 },
        ];
      }

      return {
        questionText: q.questionText,
        codeSnippet: q.codeSnippet || q.codeExamples,
        explanation: q.explanation || q.answerDetail || q.answerSummary,
        technology: q.technology,
        level: q.level,
        options: optionsList,
        questionType: 'SINGLE_CHOICE',
        orderIndex: idx + 1,
      };
    });

    onAddQuestions(transformed);
    onClose();
  };

  const filteredQuestions = questions.filter((q) => {
    if (!searchQuery.trim()) return true;
    const s = searchQuery.toLowerCase();
    return (
      q.questionText.toLowerCase().includes(s) ||
      (q.technology && q.technology.toLowerCase().includes(s))
    );
  });

  const selectedCount = Object.values(selectedIds).filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-3xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Header */}
        <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 border border-purple-100">
              <Library className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">
                Chọn Câu Hỏi Từ Ngân Hàng Câu Hỏi Lẻ
              </h3>
              <p className="text-xs text-slate-500">
                Tích chọn các câu hỏi trắc nghiệm để gắn vào bộ đề hiện tại
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Filter Toolbar */}
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row items-center gap-3 bg-white">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Tìm kiếm nội dung câu hỏi trong ngân hàng..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 pl-9 pr-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:ring-1 focus:ring-purple-500 outline-none"
            />
          </div>

          <select
            value={selectedTech}
            onChange={(e) => setSelectedTech(e.target.value)}
            className="w-full sm:w-44 h-10 px-3 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium focus:ring-1 focus:ring-purple-500 outline-none cursor-pointer"
          >
            <option value="ALL">Tất cả công nghệ</option>
            <option value="JavaScript">JavaScript</option>
            <option value="React">React</option>
            <option value="TypeScript">TypeScript</option>
            <option value="Java">Java</option>
            <option value="Spring">Spring</option>
            <option value="Python">Python</option>
            <option value="DevOps">DevOps</option>
            <option value="SQL">SQL</option>
          </select>
        </div>

        {/* Question List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {isLoading ? (
            <div className="p-12 text-center text-xs text-slate-400">
              Đang tải danh sách câu hỏi...
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400">
              Không tìm thấy câu hỏi phù hợp.
            </div>
          ) : (
            filteredQuestions.map((q) => {
              const isChecked = !!selectedIds[q.id];
              return (
                <div
                  key={q.id}
                  onClick={() => toggleSelect(q.id)}
                  className={`p-3.5 rounded-2xl border text-xs flex items-start gap-3 cursor-pointer transition-all ${
                    isChecked
                      ? 'bg-purple-50/70 border-purple-300 ring-2 ring-purple-500/20'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => toggleSelect(q.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="w-4 h-4 text-purple-600 rounded mt-0.5 cursor-pointer"
                  />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{q.questionText}</span>
                      <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-700 text-[10px] font-bold">
                        {q.technology}
                      </span>
                      {q.level && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-semibold">
                          {q.level}
                        </span>
                      )}
                    </div>
                    {q.answerSummary && (
                      <p className="text-[11px] text-slate-500 line-clamp-1">
                        Đáp án: {q.answerSummary}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-600">
            Đã chọn: <strong className="text-purple-700">{selectedCount}</strong> câu hỏi
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={onClose}
              className="border-slate-200 bg-white text-xs font-bold"
            >
              Hủy
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={handleConfirm}
              disabled={selectedCount === 0}
              className="bg-purple-600 hover:bg-purple-700 text-xs font-bold shadow-xs"
            >
              Thêm {selectedCount > 0 ? `(${selectedCount}) ` : ''}vào Bộ Đề
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
