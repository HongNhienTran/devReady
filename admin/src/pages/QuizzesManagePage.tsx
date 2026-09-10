import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminLearningService } from '@/services/adminLearningService';
import { QuizSetItem, QuizQuestionItem, QuizQuestionDetailItem } from '@/types';
import { QuizTopTabs } from '@/components/quizzes/QuizTopTabs';
import {
  QuizSetsFilterBar,
  QuizSetSortOption,
} from '@/components/quizzes/QuizSetsFilterBar';
import { QuizSetCard } from '@/components/quizzes/QuizSetCard';
import { QuizCreateSetModal } from '@/components/quizzes/QuizCreateSetModal';
import { QuizSetDeleteModal } from '@/components/quizzes/QuizSetDeleteModal';
import {
  QuizQuestionsFilterBar,
  QuestionSortOption,
} from '@/components/quizzes/QuizQuestionsFilterBar';
import { QuizSingleQuestionItem } from '@/components/quizzes/QuizSingleQuestionItem';
import { QuizSingleQuestionModal } from '@/components/quizzes/QuizSingleQuestionModal';
import { QuizDeleteModal } from '@/components/quizzes/QuizDeleteModal';
import { QuizImportModal } from '@/components/quizzes/QuizImportModal';
import { QuizPagination } from '@/components/quizzes/QuizPagination';

export const QuizzesManagePage: React.FC = () => {
  const navigate = useNavigate();

  // Tab State: 'SETS' (Quản lý theo Bộ Đề) vs 'QUESTIONS' (Kho Câu Hỏi Lẻ)
  const [activeTab, setActiveTab] = useState<'SETS' | 'QUESTIONS'>('SETS');

  // ==========================================
  // 1. QUIZ SETS STATE
  // ==========================================
  const [sets, setSets] = useState<QuizSetItem[]>([]);
  const [isLoadingSets, setIsLoadingSets] = useState(true);
  const [setSearchQuery, setSetSearchQuery] = useState('');
  const [setSelectedTopic, setSetSelectedTopic] = useState('ALL');
  const [setSelectedPosition, setSetSelectedPosition] = useState('ALL');
  const [setSelectedLevel, setSetSelectedLevel] = useState('ALL');
  const [setSortBy, setSetSortBy] = useState<QuizSetSortOption>('NEWEST');
  const [setsCurrentPage, setSetsCurrentPage] = useState(0);
  const [setsPageSize] = useState(6);
  const [setsTotalPages, setSetsTotalPages] = useState(1);
  const [setsTotalElements, setSetsTotalElements] = useState(0);

  // Create / Edit Quiz Set Modal
  const [isCreateSetModalOpen, setIsCreateSetModalOpen] = useState(false);
  const [editingSet, setEditingSet] = useState<QuizSetItem | null>(null);
  const [deletingSet, setDeletingSet] = useState<QuizSetItem | null>(null);

  // ==========================================
  // 2. INDIVIDUAL QUESTIONS STATE
  // ==========================================
  const [allQuestions, setAllQuestions] = useState<QuizQuestionItem[]>([]);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);
  const [qSearchQuery, setQSearchQuery] = useState('');
  const [qSelectedTech, setQSelectedTech] = useState('ALL');
  const [qSelectedLevel, setQSelectedLevel] = useState('ALL');
  const [qSelectedPosition, setQSelectedPosition] = useState('ALL');
  const [qSortBy, setQSortBy] = useState<QuestionSortOption>('NEWEST');
  const [qCurrentPage, setQCurrentPage] = useState(0);
  const [qPageSize] = useState(8);
  const [qTotalPages, setQTotalPages] = useState(1);
  const [qTotalElements, setQTotalElements] = useState(0);
  const [expandedQuestionIds, setExpandedQuestionIds] = useState<Record<string, boolean>>({});

  // Single Question Create / Edit Modal
  const [isSingleQuestionModalOpen, setIsSingleQuestionModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<Partial<QuizQuestionItem> | null>(null);
  const [deletingQuestionId, setDeletingQuestionId] = useState<string | null>(null);

  // Import Modal
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // ==========================================
  // LOAD DATA HANDLERS
  // ==========================================
  const loadQuizSets = useCallback(async () => {
    setIsLoadingSets(true);
    try {
      const res = await adminLearningService.getQuizSets({
        page: setsCurrentPage,
        size: setsPageSize,
        search: setSearchQuery.trim() || undefined,
        topic: setSelectedTopic === 'ALL' ? undefined : setSelectedTopic,
        position: setSelectedPosition === 'ALL' ? undefined : setSelectedPosition,
        level: setSelectedLevel === 'ALL' ? undefined : setSelectedLevel,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setSets(list);
        setSetsTotalElements(res.data.totalElements ?? list.length);
        setSetsTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load quiz sets:', e);
      setSets([]);
    } finally {
      setIsLoadingSets(false);
    }
  }, [
    setsCurrentPage,
    setsPageSize,
    setSearchQuery,
    setSelectedTopic,
    setSelectedPosition,
    setSelectedLevel,
  ]);

  useEffect(() => {
    loadQuizSets();
  }, [loadQuizSets]);

  const loadIndividualQuestions = useCallback(async () => {
    setIsLoadingQuestions(true);
    try {
      const res = await adminLearningService.getQuizQuestions({
        page: qCurrentPage,
        size: qPageSize,
        tech: qSelectedTech === 'ALL' ? undefined : qSelectedTech,
        level: qSelectedLevel === 'ALL' ? undefined : qSelectedLevel,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setAllQuestions(list);
        setQTotalElements(res.data.totalElements ?? list.length);
        setQTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load quiz questions:', e);
      setAllQuestions([]);
    } finally {
      setIsLoadingQuestions(false);
    }
  }, [qCurrentPage, qPageSize, qSelectedTech, qSelectedLevel]);

  useEffect(() => {
    loadIndividualQuestions();
  }, [loadIndividualQuestions]);

  // Sorting Sets
  const sortedSets = useMemo(() => {
    const list = [...sets];
    switch (setSortBy) {
      case 'TITLE_AZ':
        return list.sort((a, b) => a.title.localeCompare(b.title));
      case 'TITLE_ZA':
        return list.sort((a, b) => b.title.localeCompare(a.title));
      case 'QUESTIONS_DESC':
        return list.sort(
          (a, b) => (b.totalQuestions || 0) - (a.totalQuestions || 0)
        );
      case 'DURATION_DESC':
        return list.sort(
          (a, b) => (b.durationMinutes || 0) - (a.durationMinutes || 0)
        );
      case 'OLDEST':
        return list;
      case 'NEWEST':
      default:
        return list;
    }
  }, [sets, setSortBy]);

  // Filtering & Sorting Individual Questions
  const filteredQuestions = useMemo(() => {
    let list = [...allQuestions];
    if (qSearchQuery.trim()) {
      const s = qSearchQuery.toLowerCase().trim();
      list = list.filter(
        (q) =>
          q.questionText.toLowerCase().includes(s) ||
          (q.technology && q.technology.toLowerCase().includes(s)) ||
          (q.explanation && q.explanation.toLowerCase().includes(s))
      );
    }
    if (qSelectedPosition !== 'ALL') {
      list = list.filter(
        (q) =>
          q.targetPositions &&
          q.targetPositions.toLowerCase().includes(qSelectedPosition.toLowerCase())
      );
    }
    switch (qSortBy) {
      case 'QUESTION_AZ':
        return list.sort((a, b) => a.questionText.localeCompare(b.questionText));
      case 'QUESTION_ZA':
        return list.sort((a, b) => b.questionText.localeCompare(a.questionText));
      case 'OLDEST':
        return list;
      case 'NEWEST':
      default:
        return list;
    }
  }, [allQuestions, qSearchQuery, qSelectedPosition, qSortBy]);

  // Refresh
  const handleRefresh = () => {
    if (activeTab === 'SETS') {
      loadQuizSets();
    } else {
      loadIndividualQuestions();
    }
  };

  // ==========================================
  // QUIZ SET ACTIONS
  // ==========================================
  const handleSaveSet = async (payload: {
    id?: string;
    title: string;
    topic: string;
    level: string;
    targetPosition: string;
    durationMinutes: number;
    passingScore: number;
    questions: QuizQuestionDetailItem[];
  }) => {
    if (payload.id) {
      await adminLearningService.updateQuizSet(payload.id, payload);
    } else {
      await adminLearningService.createQuizSet(payload);
    }
    loadQuizSets();
  };

  const handleConfirmDeleteSet = async () => {
    if (!deletingSet) return;
    try {
      await adminLearningService.deleteQuizSet(deletingSet.id);
      setDeletingSet(null);
      loadQuizSets();
    } catch (e) {
      console.error('Failed to delete quiz set:', e);
    }
  };

  // ==========================================
  // INDIVIDUAL QUESTION ACTIONS
  // ==========================================
  const handleToggleExpandQuestion = (id: string) => {
    setExpandedQuestionIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleSaveQuestion = async (payload: Partial<QuizQuestionItem>) => {
    if (payload.id) {
      await adminLearningService.updateQuizQuestion(payload.id, payload);
    } else {
      await adminLearningService.createQuizQuestion(payload);
    }
    loadIndividualQuestions();
  };

  const handleConfirmDeleteQuestion = async () => {
    if (!deletingQuestionId) return;
    try {
      await adminLearningService.deleteQuizQuestion(deletingQuestionId);
      setDeletingQuestionId(null);
      loadIndividualQuestions();
    } catch (e) {
      console.error('Failed to delete question:', e);
    }
  };

  // ==========================================
  // IMPORT ACTION
  // ==========================================
  const handleImportQuestions = async (imported: QuizQuestionDetailItem[]) => {
    for (const item of imported) {
      await adminLearningService.createQuizQuestion({
        technology: item.technology || 'JavaScript',
        level: item.level || 'INTERN',
        questionText: item.questionText,
        explanation: item.explanation,
        options: (item.options || []).map((o) => o.content),
        correctOptionIndex: item.options?.findIndex((o) => o.isCorrect) ?? 0,
      });
    }
    loadIndividualQuestions();
    loadQuizSets();
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* 1. Top Header Tabs & Action Toolbar */}
      <QuizTopTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalSets={setsTotalElements}
        totalQuestions={qTotalElements}
        onRefresh={handleRefresh}
        onCreateSet={() => {
          setEditingSet(null);
          setIsCreateSetModalOpen(true);
        }}
        onCreateQuestion={() => {
          setEditingQuestion(null);
          setIsSingleQuestionModalOpen(true);
        }}
        onOpenImport={() => setIsImportModalOpen(true)}
      />

      {/* 2. TAB 1: Quản lý theo Bộ Đề (SETS) */}
      {activeTab === 'SETS' && (
        <div className="space-y-6">
          {/* Filters */}
          <QuizSetsFilterBar
            searchQuery={setSearchQuery}
            onSearchChange={setSetSearchQuery}
            selectedTopic={setSelectedTopic}
            onTopicChange={setSetSelectedTopic}
            selectedPosition={setSelectedPosition}
            onPositionChange={setSetSelectedPosition}
            selectedLevel={setSelectedLevel}
            onLevelChange={setSetSelectedLevel}
            sortBy={setSortBy}
            onSortChange={setSetSortBy}
            totalElements={setsTotalElements}
          />

          {/* Sets Grid */}
          {isLoadingSets ? (
            <div className="p-16 text-center text-xs text-slate-400 font-medium">
              Đang tải danh sách bộ đề thi...
            </div>
          ) : sortedSets.length === 0 ? (
            <div className="p-16 text-center rounded-3xl bg-white border border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-slate-800">
                Không tìm thấy bộ đề thi nào
              </h3>
              <p className="text-xs text-slate-500">
                Hãy thử thay đổi bộ lọc tìm kiếm hoặc tạo một bộ đề thi trắc nghiệm mới.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {sortedSets.map((s) => (
                <QuizSetCard
                  key={s.id}
                  quizSet={s}
                  onEdit={() => navigate(`/quizzes/sets/${s.id}`)}
                  onDelete={() => setDeletingSet(s)}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {setsTotalPages > 1 && (
            <QuizPagination
              currentPage={setsCurrentPage}
              totalPages={setsTotalPages}
              totalElements={setsTotalElements}
              isLoading={isLoadingSets}
              onPageChange={setSetsCurrentPage}
            />
          )}
        </div>
      )}

      {/* 3. TAB 2: Kho Câu Hỏi Lẻ (QUESTIONS) */}
      {activeTab === 'QUESTIONS' && (
        <div className="space-y-6">
          {/* Filters */}
          <QuizQuestionsFilterBar
            searchQuery={qSearchQuery}
            onSearchChange={setQSearchQuery}
            selectedTech={qSelectedTech}
            onTechChange={setQSelectedTech}
            selectedLevel={qSelectedLevel}
            onLevelChange={setQSelectedLevel}
            selectedPosition={qSelectedPosition}
            onPositionChange={setQSelectedPosition}
            sortBy={qSortBy}
            onSortChange={setQSortBy}
            totalElements={qTotalElements}
          />

          {/* Questions List */}
          {isLoadingQuestions ? (
            <div className="p-16 text-center text-xs text-slate-400 font-medium">
              Đang tải danh sách câu hỏi...
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="p-16 text-center rounded-3xl bg-white border border-slate-200 space-y-3">
              <h3 className="text-sm font-bold text-slate-800">
                Không tìm thấy câu hỏi nào
              </h3>
              <p className="text-xs text-slate-500">
                Hãy thử thay đổi từ khóa tìm kiếm hoặc bấm "+ Thêm Câu Hỏi Lẻ".
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map((q, idx) => (
                <QuizSingleQuestionItem
                  key={q.id}
                  quiz={q}
                  index={qCurrentPage * qPageSize + idx}
                  isExpanded={!!expandedQuestionIds[q.id]}
                  onToggleExpand={() => handleToggleExpandQuestion(q.id)}
                  onEdit={() => {
                    setEditingQuestion(q);
                    setIsSingleQuestionModalOpen(true);
                  }}
                  onDelete={() => setDeletingQuestionId(q.id)}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {qTotalPages > 1 && (
            <QuizPagination
              currentPage={qCurrentPage}
              totalPages={qTotalPages}
              totalElements={qTotalElements}
              isLoading={isLoadingQuestions}
              onPageChange={setQCurrentPage}
            />
          )}
        </div>
      )}

      {/* Modals */}
      <QuizCreateSetModal
        isOpen={isCreateSetModalOpen}
        onClose={() => setIsCreateSetModalOpen(false)}
        onSave={handleSaveSet}
        initialSet={editingSet}
      />

      <QuizSetDeleteModal
        isOpen={!!deletingSet}
        onClose={() => setDeletingSet(null)}
        onConfirm={handleConfirmDeleteSet}
        isDeleting={false}
        quizSet={deletingSet}
      />

      <QuizSingleQuestionModal
        isOpen={isSingleQuestionModalOpen}
        onClose={() => setIsSingleQuestionModalOpen(false)}
        onSave={handleSaveQuestion}
        initialData={editingQuestion}
      />

      <QuizDeleteModal
        isOpen={!!deletingQuestionId}
        onClose={() => setDeletingQuestionId(null)}
        onConfirm={handleConfirmDeleteQuestion}
        isSubmitting={false}
      />

      <QuizImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportQuestions}
      />
    </div>
  );
};
