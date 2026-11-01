import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { adminLearningService } from '@/services/adminLearningService';
import { QuizSetItem, QuizQuestionItem, QuizQuestionDetailItem } from '@/types';
import { QuizTopTabs } from '@/components/quizzes/QuizTopTabs';
import {
  QuizSetsFilterBar,
  QuizSetSortOption,
} from '@/components/quizzes/QuizSetsFilterBar';
import { QuizSetCard } from '@/components/quizzes/QuizSetCard';
import { QuizSetDeleteModal } from '@/components/quizzes/QuizSetDeleteModal';
import {
  QuizQuestionsFilterBar,
  QuestionSortOption,
} from '@/components/quizzes/QuizQuestionsFilterBar';
import { QuizSingleQuestionItem } from '@/components/quizzes/QuizSingleQuestionItem';
import { QuizSingleQuestionModal } from '@/components/quizzes/QuizSingleQuestionModal';
import { QuizDeleteModal } from '@/components/quizzes/QuizDeleteModal';
import { QuizImportModal } from '@/components/quizzes/QuizImportModal';

export const QuizzesManagePage: React.FC = () => {
  const navigate = useNavigate();

  // Tab State: 'SETS' (Quản lý theo Bộ Đề) vs 'QUESTIONS' (Kho Câu Hỏi Lẻ)
  const [activeTab, setActiveTab] = useState<'SETS' | 'QUESTIONS'>('SETS');

  // Shared Filter Options loaded from Backend Database
  const [topicOptions, setTopicOptions] = useState<string[]>([]);
  const [positionOptions, setPositionOptions] = useState<string[]>([]);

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
  const [setsRefreshKey, setSetsRefreshKey] = useState(0);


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
  const [questionsRefreshKey, setQuestionsRefreshKey] = useState(0);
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
  const loadQuizSets = useCallback(
    async (overrides?: {
      search?: string;
      topic?: string;
      position?: string;
      level?: string;
      page?: number;
    }) => {
      setIsLoadingSets(true);
      try {
        const searchVal = overrides && overrides.search !== undefined ? overrides.search : setSearchQuery;
        const topicVal = overrides && overrides.topic !== undefined ? overrides.topic : setSelectedTopic;
        const posVal = overrides && overrides.position !== undefined ? overrides.position : setSelectedPosition;
        const lvlVal = overrides && overrides.level !== undefined ? overrides.level : setSelectedLevel;
        const pageVal = overrides && overrides.page !== undefined ? overrides.page : setsCurrentPage;

        const res = await adminLearningService.getQuizSets({
          page: pageVal,
          size: setsPageSize,
          search: searchVal.trim() || undefined,
          topic: !topicVal || topicVal === 'ALL' ? undefined : topicVal,
          position: !posVal || posVal === 'ALL' ? undefined : posVal,
          level: !lvlVal || lvlVal === 'ALL' ? undefined : lvlVal,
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
    },
    [
      setsCurrentPage,
      setsPageSize,
      setSearchQuery,
      setSelectedTopic,
      setSelectedPosition,
      setSelectedLevel,
      setsRefreshKey,
    ]
  );

  const loadFilterOptions = useCallback(async () => {
    try {
      const res = await adminLearningService.getQuizFilterOptions();
      if (res.data) {
        setTopicOptions(res.data.technologies ?? []);
        setPositionOptions(res.data.positions ?? []);
      }
    } catch (e) {
      console.error('Failed to load quiz filter options:', e);
    }
  }, []);

  useEffect(() => {
    loadFilterOptions();
  }, [loadFilterOptions]);

  // Reset Sets pagination when filter / sort changes
  useEffect(() => {
    setSetsCurrentPage(0);
  }, [setSelectedTopic, setSelectedPosition, setSelectedLevel, setSortBy]);

  // Reset Questions pagination when filter / sort changes
  useEffect(() => {
    setQCurrentPage(0);
  }, [qSelectedTech, qSelectedLevel, qSelectedPosition, qSortBy]);

  useEffect(() => {
    loadQuizSets();
  }, [loadQuizSets]);

  const loadIndividualQuestions = useCallback(
    async (overrides?: {
      search?: string;
      tech?: string;
      level?: string;
      position?: string;
      page?: number;
    }) => {
      setIsLoadingQuestions(true);
      try {
        const techVal = overrides && overrides.tech !== undefined ? overrides.tech : qSelectedTech;
        const lvlVal = overrides && overrides.level !== undefined ? overrides.level : qSelectedLevel;
        const pageVal = overrides && overrides.page !== undefined ? overrides.page : qCurrentPage;

        const res = await adminLearningService.getQuizQuestions({
          page: pageVal,
          size: qPageSize,
          tech: !techVal || techVal === 'ALL' ? undefined : techVal,
          level: !lvlVal || lvlVal === 'ALL' ? undefined : lvlVal,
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
    },
    [qCurrentPage, qPageSize, qSelectedTech, qSelectedLevel, questionsRefreshKey]
  );

  useEffect(() => {
    loadIndividualQuestions();
  }, [loadIndividualQuestions]);

  // Sorting Quiz Sets client-side if needed
  const sortedSets = useMemo(() => {
    const list = [...sets];
    switch (setSortBy) {
      case 'TITLE_AZ':
        return list.sort((a, b) => a.title.localeCompare(b.title, 'vi'));
      case 'TITLE_ZA':
        return list.sort((a, b) => b.title.localeCompare(a.title, 'vi'));
      case 'QUESTIONS_DESC':
        return list.sort(
          (a, b) => (b.totalQuestions || 0) - (a.totalQuestions || 0)
        );
      case 'DURATION_DESC':
        return list.sort(
          (a, b) => (b.durationMinutes || 0) - (a.durationMinutes || 0)
        );
      case 'OLDEST':
        return list.sort((a, b) => {
          const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tA - tB;
        });
      case 'NEWEST':
      default:
        return list.sort((a, b) => {
          const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tB - tA;
        });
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
        return list.sort((a, b) => a.questionText.localeCompare(b.questionText, 'vi'));
      case 'QUESTION_ZA':
        return list.sort((a, b) => b.questionText.localeCompare(a.questionText, 'vi'));
      case 'OLDEST':
        return list.sort((a, b) => {
          const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tA - tB;
        });
      case 'NEWEST':
      default:
        return list.sort((a, b) => {
          const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tB - tA;
        });
    }
  }, [allQuestions, qSearchQuery, qSelectedPosition, qSortBy]);

  // Xóa toàn bộ bộ lọc, từ khóa tìm kiếm, đặt lại sắp xếp và tải lại danh sách Bộ đề thi
  const handleRefreshSets = () => {
    setSetSearchQuery('');
    setSetSelectedTopic('ALL');
    setSetSelectedPosition('ALL');
    setSetSelectedLevel('ALL');
    setSetSortBy('NEWEST');
    setSetsCurrentPage(0);
    setSetsRefreshKey((prev) => prev + 1);
    loadFilterOptions();
    loadQuizSets({
      search: '',
      topic: 'ALL',
      position: 'ALL',
      level: 'ALL',
      page: 0,
    });
  };

  // Xóa toàn bộ bộ lọc, từ khóa tìm kiếm, đặt lại sắp xếp và tải lại danh sách Câu hỏi lẻ
  const handleRefreshQuestions = () => {
    setQSearchQuery('');
    setQSelectedTech('ALL');
    setQSelectedLevel('ALL');
    setQSelectedPosition('ALL');
    setQSortBy('NEWEST');
    setQCurrentPage(0);
    setQuestionsRefreshKey((prev) => prev + 1);
    loadFilterOptions();
    loadIndividualQuestions({
      search: '',
      tech: 'ALL',
      level: 'ALL',
      position: 'ALL',
      page: 0,
    });
  };

  // Xử lý nút tải lại chung ở Header Tabs
  const handleRefresh = () => {
    if (activeTab === 'SETS') {
      handleRefreshSets();
    } else {
      handleRefreshQuestions();
    }
  };

  // ==========================================
  // QUIZ SET ACTIONS
  // ==========================================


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
    <div className="space-y-5 animate-fadeIn pb-12">
      {/* 1. Top Header Tabs & Action Toolbar (Consistent with Flashcards) */}
      <QuizTopTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalSets={setsTotalElements}
        totalQuestions={qTotalElements}
        onRefresh={handleRefresh}
        onCreateSet={() => navigate('/quizzes/sets/new')}
        onCreateQuestion={() => {
          setEditingQuestion(null);
          setIsSingleQuestionModalOpen(true);
        }}
        onOpenImport={() => setIsImportModalOpen(true)}
      />

      {/* 2. TAB 1: Quản lý theo Bộ Đề (SETS) */}
      {activeTab === 'SETS' && (
        <div className="space-y-4">
          {/* Filters (1-line clean bar) */}
          <QuizSetsFilterBar
            searchQuery={setSearchQuery}
            onSearchChange={setSetSearchQuery}
            onSearch={loadQuizSets}
            onClear={() => {
              setSetSearchQuery('');
              loadQuizSets();
            }}
            topics={topicOptions}
            positions={positionOptions}
            selectedTopic={setSelectedTopic}
            onTopicChange={setSetSelectedTopic}
            selectedPosition={setSelectedPosition}
            onPositionChange={setSetSelectedPosition}
            selectedLevel={setSelectedLevel}
            onLevelChange={setSetSelectedLevel}
            sortBy={setSortBy}
            onSortChange={setSetSortBy}
            onRefresh={handleRefreshSets}
          />

          {/* Sets Grid */}
          {isLoadingSets ? (
            <div className="p-16 text-center text-xs text-slate-400 font-medium">
              Đang tải danh sách bộ đề thi...
            </div>
          ) : sortedSets.length === 0 ? (
            <div className="p-16 text-center rounded-2xl bg-white border border-slate-200 space-y-2">
              <h3 className="text-sm font-bold text-slate-800">
                Không tìm thấy bộ đề thi nào
              </h3>
              <p className="text-xs text-slate-500">
                Hãy thử thay đổi bộ lọc tìm kiếm hoặc tạo một bộ đề thi trắc nghiệm mới.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {sortedSets.map((s) => (
                <QuizSetCard
                  key={s.id}
                  quizSet={s}
                  onNavigateDetail={(id) => navigate(`/quizzes/sets/${id}`)}
                  onDelete={() => setDeletingSet(s)}
                />
              ))}
            </div>
          )}

          {/* Sets Pagination */}
          {setsTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-xs text-slate-500">
                Hiển thị trang <strong>{setsCurrentPage + 1}</strong> / {setsTotalPages} (Tổng cộng{' '}
                {setsTotalElements} bộ đề)
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={setsCurrentPage === 0}
                  onClick={() => setSetsCurrentPage((p) => Math.max(0, p - 1))}
                  className="cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <ChevronLeft className="h-3.5 w-3.5" /> Trước
                  </span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={setsCurrentPage >= setsTotalPages - 1}
                  onClick={() => setSetsCurrentPage((p) => Math.min(setsTotalPages - 1, p + 1))}
                  className="cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    Sau <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. TAB 2: Kho Câu Hỏi Lẻ (QUESTIONS) */}
      {activeTab === 'QUESTIONS' && (
        <div className="space-y-4">
          {/* Filters (1-line clean bar) */}
          <QuizQuestionsFilterBar
            searchQuery={qSearchQuery}
            onSearchChange={setQSearchQuery}
            onClear={() => setQSearchQuery('')}
            topics={topicOptions}
            positions={positionOptions}
            selectedTech={qSelectedTech}
            onTechChange={setQSelectedTech}
            selectedLevel={qSelectedLevel}
            onLevelChange={setQSelectedLevel}
            selectedPosition={qSelectedPosition}
            onPositionChange={setQSelectedPosition}
            sortBy={qSortBy}
            onSortChange={setQSortBy}
            onRefresh={handleRefreshQuestions}
            onAddNewQuestion={() => {
              setEditingQuestion(null);
              setIsSingleQuestionModalOpen(true);
            }}
          />

          {/* Questions List */}
          {isLoadingQuestions ? (
            <div className="p-16 text-center text-xs text-slate-400 font-medium">
              Đang tải danh sách câu hỏi...
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="p-16 text-center rounded-2xl bg-white border border-slate-200 space-y-2">
              <h3 className="text-sm font-bold text-slate-800">
                Không tìm thấy câu hỏi nào
              </h3>
              <p className="text-xs text-slate-500">
                Hãy thử thay đổi từ khóa tìm kiếm hoặc bấm "Thêm câu hỏi mới".
              </p>
            </div>
          ) : (
            <div className="space-y-3">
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

          {/* Questions Pagination */}
          {qTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-xs text-slate-500">
                Hiển thị trang <strong>{qCurrentPage + 1}</strong> / {qTotalPages} (Tổng cộng{' '}
                {qTotalElements} câu hỏi)
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={qCurrentPage === 0}
                  onClick={() => setQCurrentPage((p) => Math.max(0, p - 1))}
                  className="cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <ChevronLeft className="h-3.5 w-3.5" /> Trước
                  </span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={qCurrentPage >= qTotalPages - 1}
                  onClick={() => setQCurrentPage((p) => Math.min(qTotalPages - 1, p + 1))}
                  className="cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    Sau <ChevronRight className="h-3.5 w-3.5" />
                  </span>
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Modals */}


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

export default QuizzesManagePage;
