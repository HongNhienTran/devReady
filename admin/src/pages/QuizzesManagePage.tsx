import React, { useState, useEffect } from 'react';
import { Plus, Trash2, Edit3, Search, Filter, CheckCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { adminLearningService } from '@/services/adminLearningService';
import { QuizQuestionItem } from '@/types';

export const QuizzesManagePage: React.FC = () => {
  const [quizzes, setQuizzes] = useState<QuizQuestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState('ALL');

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Partial<QuizQuestionItem> | null>(null);

  useEffect(() => {
    loadQuizzes();
  }, [selectedTech]);

  const loadQuizzes = async () => {
    setIsLoading(true);
    try {
      const res = await adminLearningService.getQuizQuestions({
        tech: selectedTech === 'ALL' ? undefined : selectedTech,
      });
      if (res.data?.items) {
        setQuizzes(res.data.items);
      }
    } catch (e) {
      // Mock Fallback
      setQuizzes([
        {
          id: 'q-1',
          technology: 'React',
          level: 'JUNIOR',
          questionText: 'Hook nào trong React được sử dụng để tối ưu hóa việc ghi nhớ giá trị tính toán tốn kém tài nguyên (expensive calculation)?',
          options: ['useCallback', 'useMemo', 'useRef', 'useEffect'],
          correctOptionIndex: 1,
          explanation: 'useMemo ghi nhớ kết quả tính toán giữa các lần re-render, chỉ tính toán lại khi dependencies thay đổi.',
          createdAt: '2026-08-20T00:00:00Z',
        },
        {
          id: 'q-2',
          technology: 'Java Spring',
          level: 'MIDDLE',
          questionText: 'Annotation nào trong Spring Boot được dùng để cấu hình xử lý ngoại lệ tập trung cho toàn bộ Controller (Global Exception Handler)?',
          options: ['@ExceptionHandler', '@ControllerAdvice', '@ResponseBody', '@ResponseStatus'],
          correctOptionIndex: 1,
          explanation: '@ControllerAdvice kết hợp với @ExceptionHandler cho phép bắt và xử lý exception tập trung trong toàn bộ ứng dụng.',
          createdAt: '2026-08-22T00:00:00Z',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveQuiz = () => {
    if (!editingQuiz?.questionText) return;

    if (editingQuiz.id) {
      setQuizzes((prev) =>
        prev.map((q) => (q.id === editingQuiz.id ? ({ ...q, ...editingQuiz } as QuizQuestionItem) : q))
      );
    } else {
      const newQ: QuizQuestionItem = {
        id: `q-${Date.now()}`,
        technology: editingQuiz.technology || 'React',
        level: editingQuiz.level || 'JUNIOR',
        questionText: editingQuiz.questionText,
        options: editingQuiz.options || ['Đáp án A', 'Đáp án B', 'Đáp án C', 'Đáp án D'],
        correctOptionIndex: editingQuiz.correctOptionIndex || 0,
        explanation: editingQuiz.explanation || '',
        createdAt: new Date().toISOString(),
      };
      setQuizzes([newQ, ...quizzes]);
    }
    setIsModalOpen(false);
  };

  const handleDeleteQuiz = (id: string) => {
    setQuizzes((prev) => prev.filter((q) => q.id !== id));
  };

  const filteredQuizzes = quizzes.filter(
    (q) =>
      q.questionText.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.technology.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Ngân hàng Đề thi Trắc nghiệm (Quizzes)
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Quản lý các câu hỏi trắc nghiệm kỹ thuật và đáp án giải thích chi tiết
          </p>
        </div>

        <Button
          variant="primary"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={() => {
            setEditingQuiz({
              technology: 'React',
              level: 'JUNIOR',
              options: ['', '', '', ''],
              correctOptionIndex: 0,
            });
            setIsModalOpen(true);
          }}
        >
          Thêm câu hỏi Quiz mới
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full sm:max-w-md">
            <Input
              placeholder="Tìm kiếm nội dung câu hỏi, công nghệ..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4" />}
            />
          </div>

          <div className="flex items-center gap-3 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedTech}
              onChange={(e) => setSelectedTech(e.target.value)}
              className="h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer shadow-2xs"
            >
              <option value="ALL">Tất cả công nghệ</option>
              <option value="React">React</option>
              <option value="Java Spring">Java Spring</option>
              <option value="Docker">Docker</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Quizzes List */}
      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <span className="w-8 h-8 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredQuizzes.map((quiz, idx) => (
          <Card key={quiz.id} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="primary">{quiz.technology}</Badge>
                <span className="text-xs font-semibold text-slate-400">{quiz.level}</span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setEditingQuiz(quiz);
                    setIsModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-brand-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                  title="Chỉnh sửa"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteQuiz(quiz.id)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition"
                  title="Xóa"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                #{idx + 1}. {quiz.questionText}
              </p>
            </div>

            {/* Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {quiz.options.map((opt, oIdx) => {
                const isCorrect = oIdx === quiz.correctOptionIndex;
                return (
                  <div
                    key={oIdx}
                    className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
                      isCorrect
                        ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-200 font-bold'
                        : 'bg-slate-50 dark:bg-slate-800/40 border-slate-200 dark:border-slate-700/80 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <span>
                      {String.fromCharCode(65 + oIdx)}. {opt}
                    </span>
                    {isCorrect && <CheckCircle className="w-4 h-4 text-emerald-500" />}
                  </div>
                );
              })}
            </div>

            {/* Explanation */}
            {quiz.explanation && (
              <div className="p-3 rounded-xl bg-purple-50/60 dark:bg-purple-950/40 border border-purple-200/60 dark:border-purple-800/60 text-xs text-purple-700 dark:text-purple-300">
                <span className="font-bold">Giải thích: </span>
                <span>{quiz.explanation}</span>
              </div>
            )}
          </Card>
        ))}
      </div>)}

      {/* Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingQuiz?.id ? 'Chỉnh sửa Câu hỏi Quiz' : 'Tạo mới Câu hỏi Quiz'}
        maxWidth="xl"
      >
        <div className="space-y-4">
          <Input
            label="Công nghệ"
            value={editingQuiz?.technology || ''}
            onChange={(e) => setEditingQuiz({ ...editingQuiz, technology: e.target.value })}
            placeholder="VD: React, Java Spring..."
          />

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nội dung câu hỏi
            </label>
            <textarea
              rows={3}
              value={editingQuiz?.questionText || ''}
              onChange={(e) => setEditingQuiz({ ...editingQuiz, questionText: e.target.value })}
              placeholder="Nhập câu hỏi trắc nghiệm..."
              className="w-full p-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              4 Phương án đáp án (Tích chọn đáp án đúng)
            </label>
            {(editingQuiz?.options || ['', '', '', '']).map((opt, i) => (
              <div key={i} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="correct_option"
                  checked={editingQuiz?.correctOptionIndex === i}
                  onChange={() => setEditingQuiz({ ...editingQuiz, correctOptionIndex: i })}
                  className="w-4 h-4 text-brand-600 cursor-pointer"
                />
                <input
                  type="text"
                  value={opt}
                  onChange={(e) => {
                    const newOpts = [...(editingQuiz?.options || ['', '', '', ''])];
                    newOpts[i] = e.target.value;
                    setEditingQuiz({ ...editingQuiz, options: newOpts });
                  }}
                  placeholder={`Phương án ${String.fromCharCode(65 + i)}`}
                  className="flex-1 h-10 px-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-sm outline-none"
                />
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Giải thích đáp án
            </label>
            <textarea
              rows={2}
              value={editingQuiz?.explanation || ''}
              onChange={(e) => setEditingQuiz({ ...editingQuiz, explanation: e.target.value })}
              placeholder="Nhập giải thích tại sao đáp án này đúng..."
              className="w-full p-3 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-sm outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)}>
              Hủy
            </Button>
            <Button variant="primary" onClick={handleSaveQuiz}>
              Lưu Câu hỏi
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
