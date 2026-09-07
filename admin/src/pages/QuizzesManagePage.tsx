import React, { useState, useEffect, useCallback } from 'react';
import { HelpCircle } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminLearningService } from '@/services/adminLearningService';
import { QuizQuestionItem } from '@/types';
import { QuizFilterBar } from '@/components/quizzes/QuizFilterBar';
import { QuizQuestionCard } from '@/components/quizzes/QuizQuestionCard';
import { QuizQuestionModal } from '@/components/quizzes/QuizQuestionModal';
import { QuizDeleteModal } from '@/components/quizzes/QuizDeleteModal';
import { QuizPagination } from '@/components/quizzes/QuizPagination';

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
        await adminLearningService.updateQuizQuestion(editingQuiz.id, {
          technology: editingQuiz.technology,
          level: editingQuiz.level,
          questionText: editingQuiz.questionText,
          answerSummary: editingQuiz.answerSummary,
          answerDetail: editingQuiz.answerDetail,
          codeExamples: editingQuiz.codeExamples,
        });
      } else {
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
    <div className="space-y-4 animate-fadeIn">
      {/* Top Filter & Action Bar */}
      <QuizFilterBar
        totalElements={totalElements}
        onRefresh={loadQuizzes}
        onAddNew={() => {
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
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedTech={selectedTech}
        onTechChange={(val) => {
          setSelectedTech(val);
          setCurrentPage(0);
        }}
        selectedLevel={selectedLevel}
        onLevelChange={(val) => {
          setSelectedLevel(val);
          setCurrentPage(0);
        }}
      />

      {/* Quizzes List */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-24 space-y-3">
          <span className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500">Đang tải ngân hàng câu hỏi từ cơ sở dữ liệu...</p>
        </div>
      ) : filteredQuizzes.length === 0 ? (
        <Card className="py-16 text-center space-y-3 bg-white border-slate-200">
          <HelpCircle className="w-10 h-10 mx-auto text-slate-400" />
          <p className="text-sm font-semibold text-slate-700">Không tìm thấy câu hỏi nào phù hợp.</p>
          <p className="text-xs text-slate-400">Thử thay đổi bộ lọc hoặc thêm câu hỏi mới vào ngân hàng.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredQuizzes.map((quiz, idx) => (
            <QuizQuestionCard
              key={quiz.id}
              quiz={quiz}
              index={currentPage * pageSize + idx}
              isExpanded={Boolean(expandedIds[quiz.id])}
              onToggleExpand={() => toggleExpand(quiz.id)}
              onEdit={() => {
                setEditingQuiz(quiz);
                setIsModalOpen(true);
              }}
              onDelete={() => setDeletingId(quiz.id)}
            />
          ))}
        </div>
      )}

      {/* Pagination */}
      <QuizPagination
        currentPage={currentPage}
        totalPages={totalPages}
        totalElements={totalElements}
        isLoading={isLoading}
        onPageChange={setCurrentPage}
      />

      {/* Create / Edit Modal */}
      <QuizQuestionModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        quiz={editingQuiz}
        onChange={setEditingQuiz}
        onSave={handleSaveQuiz}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Modal */}
      <QuizDeleteModal
        isOpen={Boolean(deletingId)}
        onClose={() => setDeletingId(null)}
        onConfirm={handleConfirmDelete}
        isSubmitting={isSubmitting}
      />
    </div>
  );
};
