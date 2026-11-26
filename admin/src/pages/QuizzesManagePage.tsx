import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Upload, Plus, HelpCircle } from 'lucide-react';
import { adminLearningService } from '@/services/adminLearningService';
import {
  QuizSetItem,
  QuizQuestionItem,
  QuizQuestionDetailItem,
  QuizOptionItem,
} from '@/types';
import { QuizSetDeleteModal } from '@/components/quizzes/QuizSetDeleteModal';
import { QuizDeleteModal } from '@/components/quizzes/QuizDeleteModal';
import { QuizImportModal } from '@/components/quizzes/QuizImportModal';
import {
  QuizDisplayOption,
  QuizDisplayQuestion,
  QuizTopicGroup,
  UNASSIGNED_QUIZ_TOPIC_KEY,
} from '@/components/quizzes/quizDashboardTypes';
import { QuizTopicSidebar } from '@/components/quizzes/QuizTopicSidebar';
import { QuizTopicDetailColumn } from '@/components/quizzes/QuizTopicDetailColumn';
import {
  QuizQuestionsListColumn,
  QuizQuestionSortMode,
} from '@/components/quizzes/QuizQuestionsListColumn';
import { QuizQuickPreviewModal } from '@/components/quizzes/QuizQuickPreviewModal';
import QuizStats from "../components/quizzes/detail/QuizStats.tsx";
const QUESTIONS_PAGE_SIZE = 5;

export const QuizzesManagePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Raw Data from Backend
  const [sets, setSets] = useState<QuizSetItem[]>([]);
  const [allQuestions, setAllQuestions] = useState<QuizQuestionItem[]>([]);
  const [isLoadingSets, setIsLoadingSets] = useState(true);
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true);

  // Selection & Local Filtering State
  const [selectedGroupKey, setSelectedGroupKey] = useState<string>(() => {
    const searchParams = new URLSearchParams(location.search);
    if (
      location.state?.tab === 'QUESTIONS' ||
      searchParams.get('tab') === 'questions'
    ) {
      return UNASSIGNED_QUIZ_TOPIC_KEY;
    }
    return '';
  });
  const [selectedSetId, setSelectedSetId] = useState<string>('ALL');
  const [questionSearchQuery, setQuestionSearchQuery] = useState('');
  const [questionSortMode, setQuestionSortMode] =
    useState<QuizQuestionSortMode>('DEFAULT');
  const [questionsCurrentPage, setQuestionsCurrentPage] = useState(0);

  // Modals State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [deletingSet, setDeletingSet] = useState<QuizSetItem | null>(null);
  const [isDeletingSet, setIsDeletingSet] = useState(false);
  const [deletingQuestionId, setDeletingQuestionId] = useState<string | null>(null);
  const [isDeletingQuestion, setIsDeletingQuestion] = useState(false);
  const [previewState, setPreviewState] = useState<{
    questions: QuizDisplayQuestion[];
    initialIndex: number;
  } | null>(null);

  // Sync URL ?tab=questions when returning from standalone question editor
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
<<<<<<< HEAD
    if (
      location.state?.tab === 'QUESTIONS' ||
      searchParams.get('tab') === 'questions'
    ) {
      setSelectedGroupKey(UNASSIGNED_QUIZ_TOPIC_KEY);
      setSelectedSetId('ALL');
=======
    const tab = searchParams.get('tab');
    if (location.state?.tab === 'QUESTIONS' || tab === 'questions') {
      setActiveTab('QUESTIONS');
    } else if (tab === 'sets') {
      setActiveTab('SETS');
>>>>>>> dev
    }
  }, [location.state, location.search]);

  // ==========================================
  // LOAD ALL QUIZ SETS & QUESTIONS FROM BACKEND
  // ==========================================
  const loadAllSets = useCallback(async () => {
    setIsLoadingSets(true);
    try {
      const res = await adminLearningService.getQuizSets({
        page: 0,
        size: 1000,
      });
      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setSets(list);
      }
    } catch (err) {
      console.error('Failed to load quiz sets:', err);
      setSets([]);
    } finally {
      setIsLoadingSets(false);
    }
  }, []);

  const loadAllQuestions = useCallback(async () => {
    setIsLoadingQuestions(true);
    try {
      const firstRes = await adminLearningService.getQuizQuestions({
        page: 0,
        size: 1000,
        sort: 'OLDEST',
      });
      const firstList = firstRes.data?.content || firstRes.data?.items || [];
      const totalPages = Math.min(firstRes.data?.totalPages ?? 1, 10);

      if (totalPages <= 1) {
        setAllQuestions(firstList);
      } else {
        const pagePromises = [];
        for (let p = 1; p < totalPages; p++) {
          pagePromises.push(
            adminLearningService.getQuizQuestions({
              page: p,
              size: 1000,
              sort: 'OLDEST',
            })
          );
        }
        const restResponses = await Promise.all(pagePromises);
        const combined = [...firstList];
        restResponses.forEach((r) => {
          const items = r.data?.content || r.data?.items || [];
          combined.push(...items);
        });
        setAllQuestions(combined);
      }
    } catch (err) {
      console.error('Failed to load quiz questions:', err);
      setAllQuestions([]);
    } finally {
      setIsLoadingQuestions(false);
    }
  }, []);

  const reloadDashboardData = useCallback(async () => {
    await Promise.all([loadAllSets(), loadAllQuestions()]);
  }, [loadAllSets, loadAllQuestions]);

  useEffect(() => {
    void reloadDashboardData();
  }, [reloadDashboardData]);

  // ==========================================
  // NORMALIZE & GROUP DATA FOR 3 COLUMNS
  // ==========================================
  const setByIdMap = useMemo(() => {
    const map = new Map<string, QuizSetItem>();
    sets.forEach((s) => map.set(String(s.id), s));
    return map;
  }, [sets]);

  const normalizedQuestions = useMemo<QuizDisplayQuestion[]>(() => {
    return allQuestions.map((q, idx) => {
      const quizIdStr = q.quizId ? String(q.quizId) : undefined;
      const parentSet = quizIdStr ? setByIdMap.get(quizIdStr) : undefined;

      const mappedOptions: QuizDisplayOption[] = (q.options || []).map(
        (opt: string | QuizOptionItem, optIdx: number) => {
          if (typeof opt === 'string') {
            return {
              content: opt,
              isCorrect: q.correctOptionIndex === optIdx,
              orderIndex: optIdx + 1,
            };
          }
          return {
            id: opt.id ? String(opt.id) : undefined,
            content: opt.content || '',
            isCorrect: Boolean(opt.isCorrect) || q.correctOptionIndex === optIdx,
            orderIndex: opt.orderIndex ?? optIdx + 1,
          };
        }
      );

      const topicName =
        parentSet?.topic?.trim() || q.technology?.trim() || 'Chung';

      return {
        id: String(q.id),
        quizId: quizIdStr,
        quizTitle: parentSet?.title || '',
        topicName: quizIdStr ? topicName : 'Kho câu hỏi lẻ',
        level: parentSet?.level || q.level || 'ALL',
        targetPosition:
          parentSet?.targetPosition || q.targetPositions || 'ALL',
        questionText: q.questionText || '',
        codeSnippet: q.codeSnippet || '',
        answerSummary: q.answerSummary || q.explanation || '',
        options: mappedOptions,
        orderIndex: idx + 1,
        rawItem: q,
      };
    });
  }, [allQuestions, setByIdMap]);

  const questionsBySetId = useMemo(() => {
    const record: Record<string, QuizDisplayQuestion[]> = {};
    normalizedQuestions.forEach((q) => {
      if (!q.quizId) return;
      if (!record[q.quizId]) {
        record[q.quizId] = [];
      }
      record[q.quizId].push(q);
    });
    return record;
  }, [normalizedQuestions]);

  const questionCountBySetId = useMemo(() => {
    const counts: Record<string, number> = {};
    sets.forEach((s) => {
      const id = String(s.id);
      const loadedList = questionsBySetId[id];
      counts[id] =
        !isLoadingQuestions && loadedList !== undefined
          ? loadedList.length
          : (s.totalQuestions ?? s.total ?? s.questionsCount ?? 0);
    });
    return counts;
  }, [sets, questionsBySetId, isLoadingQuestions]);

  const unassignedQuestions = useMemo(
    () => normalizedQuestions.filter((q) => !q.quizId),
    [normalizedQuestions]
  );

  const topicGroups = useMemo<QuizTopicGroup[]>(() => {
    const groupMap = new Map<string, QuizTopicGroup>();

    sets.forEach((set) => {
      const rawTopic = set.topic?.trim() || 'Chung';
      const groupKey = rawTopic.toLowerCase();
      const setQCount =
        questionCountBySetId[String(set.id)] ??
        set.totalQuestions ??
        set.total ??
        0;

      const existing = groupMap.get(groupKey);
      if (!existing) {
        groupMap.set(groupKey, {
          key: groupKey,
          name: rawTopic,
          sets: [set],
          totalQuestions: setQCount,
          positions:
            set.targetPosition && set.targetPosition !== 'ALL'
              ? [set.targetPosition]
              : [],
        });
      } else {
        existing.sets.push(set);
        existing.totalQuestions += setQCount;
        if (
          set.targetPosition &&
          set.targetPosition !== 'ALL' &&
          !existing.positions.includes(set.targetPosition)
        ) {
          existing.positions.push(set.targetPosition);
        }
      }
    });

    const list = Array.from(groupMap.values());

    list.push({
      key: UNASSIGNED_QUIZ_TOPIC_KEY,
      name: 'Kho câu hỏi lẻ',
      isUnassigned: true,
      sets: [],
      totalQuestions: unassignedQuestions.length,
      positions: [],
    });

    return list;
  }, [sets, questionCountBySetId, unassignedQuestions.length]);

  // Auto-select initial valid group when data arrives
  useEffect(() => {
    if (isLoadingSets) return;

    const regularGroups = topicGroups.filter((g) => !g.isUnassigned);
    const currentExists = topicGroups.some((g) => g.key === selectedGroupKey);

    if (!selectedGroupKey || !currentExists) {
      if (regularGroups.length > 0) {
        const firstGroup = regularGroups[0];
        setSelectedGroupKey(firstGroup.key);
        setSelectedSetId(
          firstGroup.sets[0] ? String(firstGroup.sets[0].id) : 'ALL'
        );
      } else if (unassignedQuestions.length > 0) {
        setSelectedGroupKey(UNASSIGNED_QUIZ_TOPIC_KEY);
        setSelectedSetId('ALL');
      }
    }
  }, [
    isLoadingSets,
    topicGroups,
    selectedGroupKey,
    unassignedQuestions.length,
  ]);

  const activeGroup = useMemo(
    () => topicGroups.find((g) => g.key === selectedGroupKey) || null,
    [topicGroups, selectedGroupKey]
  );

  // Ensure selectedSetId remains valid inside activeGroup
  useEffect(() => {
    if (!activeGroup || activeGroup.isUnassigned) {
      if (selectedSetId !== 'ALL') setSelectedSetId('ALL');
      return;
    }
    if (
      selectedSetId !== 'ALL' &&
      !activeGroup.sets.some((s) => String(s.id) === selectedSetId)
    ) {
      setSelectedSetId(
        activeGroup.sets[0] ? String(activeGroup.sets[0].id) : 'ALL'
      );
    }
  }, [activeGroup, selectedSetId]);

  const activeSet = useMemo(() => {
    if (!activeGroup || activeGroup.isUnassigned || selectedSetId === 'ALL') {
      return null;
    }
    return activeGroup.sets.find((s) => String(s.id) === selectedSetId) || null;
  }, [activeGroup, selectedSetId]);

  // Filtered Questions for Column 3
  const filteredQuestions = useMemo<QuizDisplayQuestion[]>(() => {
    if (!activeGroup) return [];

    let baseList: QuizDisplayQuestion[] = [];
    if (activeGroup.isUnassigned) {
      baseList = unassignedQuestions;
    } else if (selectedSetId !== 'ALL') {
      baseList = questionsBySetId[selectedSetId] || [];
    } else {
      activeGroup.sets.forEach((s) => {
        const list = questionsBySetId[String(s.id)] || [];
        baseList.push(...list);
      });
    }

    const q = questionSearchQuery.trim().toLowerCase();
    if (!q) return baseList;

    return baseList.filter(
      (item) =>
        item.questionText.toLowerCase().includes(q) ||
        item.answerSummary.toLowerCase().includes(q) ||
        item.codeSnippet.toLowerCase().includes(q) ||
        item.quizTitle.toLowerCase().includes(q) ||
        item.options.some((opt) => opt.content.toLowerCase().includes(q))
    );
  }, [
    activeGroup,
    unassignedQuestions,
    selectedSetId,
    questionsBySetId,
    questionSearchQuery,
  ]);

  // ==========================================
  // INTERACTION HANDLERS
  // ==========================================
  const handleSelectGroup = (groupKey: string) => {
    setSelectedGroupKey(groupKey);
    const targetGroup = topicGroups.find((g) => g.key === groupKey);
    if (
      targetGroup &&
      !targetGroup.isUnassigned &&
      targetGroup.sets.length > 0
    ) {
      setSelectedSetId(String(targetGroup.sets[0].id));
    } else {
      setSelectedSetId('ALL');
    }
    setQuestionSearchQuery('');
    setQuestionsCurrentPage(0);
  };

  const handleSelectSet = (setId: string) => {
    setSelectedSetId(setId);
    setQuestionsCurrentPage(0);
  };

  const handleConfirmDeleteSet = async () => {
    if (!deletingSet) return;
    setIsDeletingSet(true);
    try {
      await adminLearningService.deleteQuizSet(deletingSet.id);
      setDeletingSet(null);
      await reloadDashboardData();
    } catch (err) {
      console.error('Failed to delete quiz set:', err);
    } finally {
      setIsDeletingSet(false);
    }
  };

  const handleConfirmDeleteQuestion = async () => {
    if (!deletingQuestionId) return;
    setIsDeletingQuestion(true);
    try {
      await adminLearningService.deleteQuizQuestion(deletingQuestionId);
      setDeletingQuestionId(null);
      await reloadDashboardData();
    } catch (err) {
      console.error('Failed to delete quiz question:', err);
    } finally {
      setIsDeletingQuestion(false);
    }
  };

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
    await reloadDashboardData();
    setSelectedGroupKey(UNASSIGNED_QUIZ_TOPIC_KEY);
    setSelectedSetId('ALL');
  };

  const handleNavigateEditQuestion = (q: QuizDisplayQuestion) => {
    navigate(`/quizzes/questions/${q.id}`, {
      state: { question: q.rawItem },
    });
  };

  const hasAnyData = sets.length > 0 || unassignedQuestions.length > 0;

  return (
    <div className="space-y-3.5 max-w-[1440px] mx-auto">
      {/* Compact Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] border border-[#DBEAFE] flex items-center justify-center shrink-0">
            <HelpCircle className="w-5 h-5 text-[#2563EB]" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-[22px] font-extrabold tracking-tight text-[#0F172A] leading-tight">
              Ngân hàng câu hỏi trắc nghiệm (Quiz)
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setIsImportModalOpen(true)}
            className="h-9 px-3.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] hover:border-[#93C5FD] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
            <span>Import Excel</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/quizzes/sets/new')}
            className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Tạo bộ đề mới</span>
          </button>
        </div>
      </header>
      <QuizStats
        sets={sets}
        allQuestions={allQuestions}
        isLoading={isLoadingSets || isLoadingQuestions}
      />
      {/* Main Workspace: 3 Columns (24% / 27% / 49%) or 2 Columns (24% / 76%) for Kho câu hỏi lẻ */}
      {!isLoadingSets && !isLoadingQuestions && !hasAnyData ? (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] border border-[#DBEAFE] flex items-center justify-center mb-3">
            <HelpCircle className="w-5 h-5 text-[#2563EB]" />
          </div>
          <h2 className="text-[15px] font-bold text-[#0F172A]">
            Chưa có bộ đề Quiz nào
          </h2>
          <p className="mt-1 text-xs text-[#64748B] max-w-md">
            Bắt đầu xây dựng ngân hàng câu hỏi trắc nghiệm bằng cách nhập từ file Excel hoặc tạo bộ đề mới.
          </p>
          <div className="mt-4 flex items-center gap-2 flex-wrap justify-center">
            <button
              type="button"
              onClick={() => setIsImportModalOpen(true)}
              className="h-9 px-3.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>Import Excel</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/quizzes/sets/new')}
              className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo bộ đề mới</span>
            </button>
          </div>
        </section>
      ) : (
        <div
          className={`grid grid-cols-1 ${activeGroup?.isUnassigned
            ? 'lg:grid-cols-[24fr_76fr]'
            : 'lg:grid-cols-[24fr_27fr_49fr]'
            } gap-3.5 xl:gap-4 items-start`}
        >
          {/* Column 1 (24%): Topic Groups */}
          <QuizTopicSidebar
            groups={topicGroups}
            selectedGroupKey={selectedGroupKey}
            onSelectGroup={handleSelectGroup}
            isLoading={isLoadingSets}
          />

          {/* Column 2 (27%): Selected Topic Overview & Quiz Sets (Hidden for Kho câu hỏi lẻ) */}
          {!activeGroup?.isUnassigned && (
            <QuizTopicDetailColumn
              group={activeGroup}
              selectedSetId={selectedSetId}
              questionCountBySetId={questionCountBySetId}
              onSelectSet={handleSelectSet}
              onEditSet={(setId) => navigate(`/quizzes/sets/${setId}`)}
              onDeleteSet={(set) => setDeletingSet(set)}
              onCreateSet={() => navigate('/quizzes/sets/new')}
            />
          )}

          {/* Column 3 (49% or 76% for Kho câu hỏi lẻ): Questions List, Search, Sort & Pagination */}
          <QuizQuestionsListColumn
            group={activeGroup}
            activeSet={activeSet}
            questions={filteredQuestions}
            searchQuery={questionSearchQuery}
            onSearchChange={(val) => {
              setQuestionSearchQuery(val);
              setQuestionsCurrentPage(0);
            }}
            sortMode={questionSortMode}
            onSortModeChange={(mode) => {
              setQuestionSortMode(mode);
              setQuestionsCurrentPage(0);
            }}
            currentPage={questionsCurrentPage}
            pageSize={QUESTIONS_PAGE_SIZE}
            onPageChange={setQuestionsCurrentPage}
            isLoading={isLoadingSets || isLoadingQuestions}
            onPreviewQuestion={(question, list) => {
              const idx = list.findIndex((item) => item.id === question.id);
              setPreviewState({
                questions: list,
                initialIndex: idx >= 0 ? idx : 0,
              });
            }}
            onEditQuestion={handleNavigateEditQuestion}
            onDeleteQuestion={(question) => setDeletingQuestionId(question.id)}
            onOpenSetDetail={(setId) => navigate(`/quizzes/sets/${setId}`)}
            onCreateStandaloneQuestion={() => navigate('/quizzes/questions/new')}
          />
        </div>
      )}

      {/* Quick Preview Modal */}
      <QuizQuickPreviewModal
        isOpen={Boolean(previewState)}
        onClose={() => setPreviewState(null)}
        questions={previewState?.questions || []}
        initialIndex={previewState?.initialIndex ?? 0}
        onEditQuestion={handleNavigateEditQuestion}
      />

      {/* Delete Quiz Set Modal */}
      <QuizSetDeleteModal
        isOpen={Boolean(deletingSet)}
        onClose={() => {
          if (!isDeletingSet) setDeletingSet(null);
        }}
        onConfirm={handleConfirmDeleteSet}
        isDeleting={isDeletingSet}
        quizSet={deletingSet}
      />

      {/* Delete Individual Question Modal */}
      <QuizDeleteModal
        isOpen={Boolean(deletingQuestionId)}
        onClose={() => {
          if (!isDeletingQuestion) setDeletingQuestionId(null);
        }}
        onConfirm={handleConfirmDeleteQuestion}
        isSubmitting={isDeletingQuestion}
      />

      {/* Excel Import Modal */}
      <QuizImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportQuestions}
      />
    </div>
  );
};

export default QuizzesManagePage;
