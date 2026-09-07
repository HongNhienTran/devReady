import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Search,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Code,
  Sparkles,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { adminLearningService } from '@/services/adminLearningService';
import { QuizQuestionItem } from '@/types';

export const QuizzesManagePage: React.FC = () => {
  const [quizzes, setQuizzes] = useState<QuizQuestionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTech, setSelectedTech] = useState('ALL');
  const [selectedLevel, setSelectedLevel] = useState('ALL');

  // Pagination
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // Expanded items state
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuiz, setEditingQuiz] = useState<Partial<QuizQuestionItem> | null>(null);

  // Delete State
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadQuizzes = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await adminLearningService.getQuizQuestions({
        page: currentPage,
        size: pageSize,
        tech: selectedTech === 'ALL' ? undefined : selectedTech,
        level: selectedLevel === 'ALL' ? undefined : selectedLevel,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setQuizzes(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load quiz questions:', e);
      setQuizzes([]);
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, selectedTech, selectedLevel]);

  useEffect(() => {
    loadQuizzes();
  }, [loadQuizzes]);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSaveQuiz = async () => {
    if (!editingQuiz?.questionText?.trim()) return;

    setIsSubmitting(true);
    try {
      if (editingQuiz.id) {
        // Update API
        await adminLearningService.updateQuizQuestion(editingQuiz.id, {
          technology: editingQuiz.technology,
          level: editingQuiz.level,
          questionText: editingQuiz.questionText,
          answerSummary: editingQuiz.answerSummary,
          answerDetail: editingQuiz.answerDetail,
          codeExamples: editingQuiz.codeExamples,
        });
      } else {
        // Create API
        await adminLearningService.createQuizQuestion({
          technology: editingQuiz.technology || 'Java',
          level: editingQuiz.level || 'JUNIOR',
          questionText: editingQuiz.questionText,
          answerSummary: editingQuiz.answerSummary || '',
          answerDetail: editingQuiz.answerDetail || '',
          codeExamples: editingQuiz.codeExamples || '',
        });
      }
      setIsModalOpen(false);
      loadQuizzes();
    } catch (e) {
      console.error('Failed to save question:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingId) return;
    setIsSubmitting(true);
    try {
      await adminLearningService.deleteQuizQuestion(deletingId);
      setDeletingId(null);
      loadQuizzes();
    } catch (e) {
      console.error('Failed to delete question:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredQuizzes = quizzes.filter((q) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      q.questionText.toLowerCase().includes(query) ||
      (q.technology && q.technology.toLowerCase().includes(query)) ||
      (q.answerSummary && q.answerSummary.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Ngân hàng Câu hỏi Phỏng vấn
            </h1>
            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-brand-500/15 text-brand-400 border border-brand-500/30">
              {totalElements} CÂU HỎI THẬT
            </span>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Quản trị bộ câu hỏi chuẩn hóa đa công nghệ dùng cho AI Devie và luyện thi trắc nghiệm
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => loadQuizzes()}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            Làm mới
          </Button>

          <Button
            variant="primary"
            leftIcon={<Plus className="w-4 h-4" />}
            onClick={() => {
              setEditingQuiz({
                technology: 'Java',
                level: 'JUNIOR',
                questionText: '',
                answerSummary: '',
                answerDetail: '',
                codeExamples: '',
              });
              setIsModalOpen(true);
            }}
          >
            Thêm Câu Hỏi Mới
          </Button>
        </div>
      </div>

      {/* Filter Bar */}
      <Card className="p-4 bg-slate-900/40 border-slate-800">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <div className="md:col-span-6">
            <Input
              placeholder="Tìm kiếm nội dung câu hỏi, từ khóa kỹ thuật..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              leftIcon={<Search className="w-4 h-4 text-slate-400" />}
            />
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <select
                value={selectedTech}
                onChange={(e) => {
                  setSelectedTech(e.target.value);
                  setCurrentPage(0);
                }}
                aria-label="Lọc theo công nghệ hoặc chủ đề"
                className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả công nghệ</option>
                <option value="Java">Java</option>
                <option value="Python">Python</option>
                <option value="TypeScript">TypeScript</option>
                <option value="React">React</option>
                <option value="Architecture">Architecture</option>
                <option value="HTML">HTML</option>
                <option value="CSS">CSS</option>
              </select>
            </div>
          </div>

          <div className="md:col-span-3">
            <div className="relative">
              <select
                value={selectedLevel}
                onChange={(e) => {
                  setSelectedLevel(e.target.value);
                  setCurrentPage(0);
                }}
                aria-label="Lọc theo cấp độ"
                className="w-full h-11 px-3.5 rounded-xl bg-white dark:bg-slate-800/90 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 text-sm font-medium focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 outline-none transition cursor-pointer"
              >
                <option value="ALL">Tất cả cấp độ</option>
                <option value="INTERN">Intern</option>
                <option value="FRESHER">Fresher</option>
                <option value="JUNIOR">Junior</option>
                <option value="MIDDLE">Middle</option>
                <option value="SENIOR">Senior</option>
              </select>
            </div>
          </div>
        </div>
      </Card>

      {/* Quizzes List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <span className="w-10 h-10 border-3 border-brand-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-slate-400">Đang tải ngân hàng câu hỏi từ cơ sở dữ liệu...</p>
        </div>
      ) : filteredQuizzes.length === 0 ? (
        <Card className="py-16 text-center space-y-3 bg-slate-900/60 border-slate-800">
          <HelpCircle className="w-10 h-10 mx-auto text-slate-600" />
          <p className="text-base font-semibold text-slate-300">Không tìm thấy câu hỏi nào phù hợp.</p>
          <p className="text-xs text-slate-500">Thử thay đổi bộ lọc hoặc thêm câu hỏi mới vào ngân hàng.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredQuizzes.map((quiz, idx) => {
            const isExpanded = Boolean(expandedIds[quiz.id]);

            return (
              <Card
                key={quiz.id}
                className="space-y-4 bg-slate-900/60 border-slate-800 hover:border-slate-700 transition"
              >
                {/* Question Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-bold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                      {quiz.technology || 'Chung'}
                    </span>
                    <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                      {quiz.level || 'ALL'}
                    </span>
                    <span className="text-xs text-slate-500">
                      Câu #{currentPage * pageSize + idx + 1}
                    </span>
                  </div>

                  <div className="flex items-center gap-1 self-end sm:self-auto">
                    <button
                      type="button"
                      onClick={() => toggleExpand(quiz.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                    >
                      {isExpanded ? (
                        <>
                          <ChevronUp className="w-3.5 h-3.5" /> Thu gọn
                        </>
                      ) : (
                        <>
                          <ChevronDown className="w-3.5 h-3.5" /> Xem đáp án
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditingQuiz(quiz);
                        setIsModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-brand-400 hover:bg-slate-800 transition"
                      title="Chỉnh sửa câu hỏi"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeletingId(quiz.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition"
                      title="Xóa câu hỏi khỏi DB"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Question Prompt */}
                <div>
                  <h3 className="text-sm sm:text-base font-bold text-white leading-relaxed">
                    {quiz.questionText}
                  </h3>
                </div>

                {/* Answer Summary preview */}
                {quiz.answerSummary && (
                  <div className="p-3 rounded-xl bg-slate-800/40 border border-slate-800 text-xs text-slate-300 leading-relaxed">
                    <strong className="text-slate-200">Tóm tắt: </strong>
                    {quiz.answerSummary}
                  </div>
                )}

                {/* Expanded Detailed Answer & Code */}
                {isExpanded && (
                  <div className="space-y-3 pt-2 animate-fadeIn">
                    {quiz.answerDetail && (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-brand-400 flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" /> Giải thích chi tiết:
                        </p>
                        <div className="p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-200 leading-relaxed whitespace-pre-line">
                          {quiz.answerDetail}
                        </div>
                      </div>
                    )}

                    {quiz.codeExamples && (
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                          <Code className="w-3.5 h-3.5" /> Ví dụ code:
                        </p>
                        <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-emerald-300 overflow-x-auto">
                          <code>{quiz.codeExamples}</code>
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <Card className="p-4 bg-slate-900/60 border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            Trang <strong>{currentPage + 1}</strong> trên <strong>{totalPages}</strong> trang ({totalElements} câu hỏi)
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 0 || isLoading}
              onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
            >
              Trước
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages - 1 || isLoading}
              onClick={() => setCurrentPage((p) => p + 1)}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
            >
              Tiếp theo
            </Button>
          </div>
        </Card>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingQuiz?.id ? 'Chỉnh sửa Câu hỏi Phỏng vấn' : 'Tạo mới Câu hỏi Phỏng vấn'}
        maxWidth="xl"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Công nghệ / Chủ đề *"
              value={editingQuiz?.technology || ''}
              onChange={(e) => setEditingQuiz({ ...editingQuiz, technology: e.target.value })}
              placeholder="VD: Java, React, TypeScript..."
            />

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Cấp độ *
              </label>
              <select
                value={editingQuiz?.level || 'JUNIOR'}
                onChange={(e) => setEditingQuiz({ ...editingQuiz, level: e.target.value })}
                className="w-full h-11 px-3.5 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm outline-none"
              >
                <option value="INTERN">Intern</option>
                <option value="FRESHER">Fresher</option>
                <option value="JUNIOR">Junior</option>
                <option value="MIDDLE">Middle</option>
                <option value="SENIOR">Senior</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Nội dung câu hỏi *
            </label>
            <textarea
              rows={3}
              value={editingQuiz?.questionText || ''}
              onChange={(e) => setEditingQuiz({ ...editingQuiz, questionText: e.target.value })}
              placeholder="Nhập câu hỏi phỏng vấn..."
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Tóm tắt câu trả lời (Answer Summary)
            </label>
            <textarea
              rows={2}
              value={editingQuiz?.answerSummary || ''}
              onChange={(e) => setEditingQuiz({ ...editingQuiz, answerSummary: e.target.value })}
              placeholder="Nhập ý chính của câu trả lời..."
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Giải thích chi tiết (Detailed Explanation)
            </label>
            <textarea
              rows={4}
              value={editingQuiz?.answerDetail || ''}
              onChange={(e) => setEditingQuiz({ ...editingQuiz, answerDetail: e.target.value })}
              placeholder="Nhập giải thích cặn kẽ và các trường hợp lưu ý..."
              className="w-full p-3 rounded-xl bg-slate-800 border border-slate-700 text-white text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-slate-300">
              Ví dụ Code minh họa (Tùy chọn)
            </label>
            <textarea
              rows={3}
              value={editingQuiz?.codeExamples || ''}
              onChange={(e) => setEditingQuiz({ ...editingQuiz, codeExamples: e.target.value })}
              placeholder="Nhập mã nguồn minh họa..."
              className="w-full p-3 rounded-xl bg-slate-950 font-mono text-emerald-300 border border-slate-700 text-xs outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" onClick={() => setIsModalOpen(false)} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button
              variant="primary"
              onClick={handleSaveQuiz}
              isLoading={isSubmitting}
              disabled={!editingQuiz?.questionText?.trim()}
            >
              {editingQuiz?.id ? 'Lưu thay đổi' : 'Tạo câu hỏi ngay'}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        title="Xóa Câu Hỏi Khỏi Ngân Hàng"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-300">
            Bạn có chắc chắn muốn xóa vĩnh viễn câu hỏi này khỏi Ngân hàng câu hỏi trong cơ sở dữ liệu?
          </p>
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <Button variant="secondary" onClick={() => setDeletingId(null)} disabled={isSubmitting}>
              Hủy
            </Button>
            <Button variant="danger" onClick={handleConfirmDelete} isLoading={isSubmitting}>
              Xác nhận xóa
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
