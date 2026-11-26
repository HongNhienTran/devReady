import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Upload, Plus, Layers } from 'lucide-react';
import { adminLearningService } from '@/services/adminLearningService';
import { FlashcardSetItem, FlashcardItem } from '@/types';
import { FlashcardImportModal } from '@/components/flashcards/FlashcardImportModal';
import {
  FlashcardFeedbackModal,
  FlashcardFeedbackType,
} from '@/components/flashcards/FlashcardFeedbackModal';
import {
  FlashcardDisplayCard,
  FlashcardTopicGroup,
  UNASSIGNED_TOPIC_KEY,
} from '@/components/flashcards/flashcardDashboardTypes';
import { FlashcardTopicSidebar } from '@/components/flashcards/FlashcardTopicSidebar';
import { FlashcardTopicDetailColumn } from '@/components/flashcards/FlashcardTopicDetailColumn';
import {
  FlashcardCardsListColumn,
  CardListSortMode,
} from '@/components/flashcards/FlashcardCardsListColumn';
import { FlashcardQuickPreviewModal } from '@/components/flashcards/FlashcardQuickPreviewModal';
import { FlashcardStats } from '../components/flashcards/detail/FlashcardStats';
const CARDS_PAGE_SIZE = 5;

export const FlashcardsManagePage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();

  // Tab Management: 'SETS' (Quản lý Bộ) vs 'CARDS' (Kho Thẻ Lẻ)
  const [activeTab, setActiveTab] = useState<'SETS' | 'CARDS'>(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab === 'cards' || location.state?.tab === 'CARDS') return 'CARDS';
    return 'SETS';
  });

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tab = params.get('tab');
    if (tab === 'cards' || location.state?.tab === 'CARDS') {
      setActiveTab('CARDS');
    } else if (tab === 'sets') {
      setActiveTab('SETS');
    }
  }, [location.search, location.state]);

  // ==========================================
  // FLASHCARD SETS STATE
  // ==========================================
  const [sets, setSets] = useState<FlashcardSetItem[]>([]);
  const [allCards, setAllCards] = useState<FlashcardItem[]>([]);
  const [isLoadingSets, setIsLoadingSets] = useState(true);
  const [isLoadingCards, setIsLoadingCards] = useState(true);

  // 3-Column Selection & Local Filtering State
  const [selectedGroupKey, setSelectedGroupKey] = useState<string>(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('tab') === 'cards' || location.state?.tab === 'CARDS') {
      return UNASSIGNED_TOPIC_KEY;
    }
    return '';
  });
  const [selectedSetId, setSelectedSetId] = useState<string>('ALL');
  const [cardSearchQuery, setCardSearchQuery] = useState('');
  const [cardSortMode, setCardSortMode] = useState<CardListSortMode>('DEFAULT');
  const [cardsCurrentPage, setCardsCurrentPage] = useState(0);

  // Modals State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [previewState, setPreviewState] = useState<{
    cards: FlashcardDisplayCard[];
    initialIndex: number;
  } | null>(null);

  const [feedbackModal, setFeedbackModal] = useState<{
    type?: FlashcardFeedbackType;
    title: string;
    message: string | React.ReactNode;
    confirmText?: string;
    confirmVariant?: 'primary' | 'danger' | 'secondary';
    cancelText?: string;
    cancelVariant?: 'secondary' | 'outline' | 'danger' | 'ghost';
    onConfirm?: () => void;
    onCancel?: () => void;
    isLoading?: boolean;
  } | null>(null);

  // Sync URL ?tab=cards when returning from standalone card editor
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get('tab') === 'cards' || location.state?.tab === 'CARDS') {
      setSelectedGroupKey(UNASSIGNED_TOPIC_KEY);
      setSelectedSetId('ALL');
    }
  }, [location.search, location.state]);

  // ==========================================
  // LOAD ALL SETS & CARDS FROM BACKEND
  // ==========================================
  const loadAllSets = useCallback(async () => {
    setIsLoadingSets(true);
    try {
      const res = await adminLearningService.getFlashcardSets({
        page: 0,
        size: 1000,
        sort: 'NEWEST',
      });
      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setSets(list);
      }
    } catch (err) {
      console.error('Failed to load flashcard sets:', err);
      setSets([]);
    } finally {
      setIsLoadingSets(false);
    }
  }, []);

  const loadAllCards = useCallback(async () => {
    setIsLoadingCards(true);
    try {
      const firstRes = await adminLearningService.getFlashcards({
        page: 0,
        size: 1000,
      });
      const firstList = firstRes.data?.content || firstRes.data?.items || [];
      const totalPages = Math.min(firstRes.data?.totalPages ?? 1, 10);

      if (totalPages <= 1) {
        setAllCards(firstList);
      } else {
        const pagePromises = [];
        for (let p = 1; p < totalPages; p++) {
          pagePromises.push(
            adminLearningService.getFlashcards({ page: p, size: 1000 })
          );
        }
        const restResponses = await Promise.all(pagePromises);
        const combined = [...firstList];
        restResponses.forEach((r) => {
          const items = r.data?.content || r.data?.items || [];
          combined.push(...items);
        });
        setAllCards(combined);
      }
    } catch (err) {
      console.error('Failed to load flashcards:', err);
      setAllCards([]);
    } finally {
      setIsLoadingCards(false);
    }
  }, []);

  const reloadDashboardData = useCallback(async () => {
    await Promise.all([loadAllSets(), loadAllCards()]);
  }, [loadAllSets, loadAllCards]);

  useEffect(() => {
    void reloadDashboardData();
  }, [reloadDashboardData]);

  // ==========================================
  // NORMALIZE & GROUP DATA FOR 3 COLUMNS
  // ==========================================
  const setByIdMap = useMemo(() => {
    const map = new Map<string, FlashcardSetItem>();
    sets.forEach((s) => map.set(String(s.id), s));
    return map;
  }, [sets]);

  const normalizedCards = useMemo<FlashcardDisplayCard[]>(() => {
    return allCards.map((c, idx) => {
      const setIdStr = c.setId ? String(c.setId) : undefined;
      const parentSet = setIdStr ? setByIdMap.get(setIdStr) : undefined;
      const topicName =
        parentSet?.topic?.trim() ||
        c.technology?.trim() ||
        c.tech?.trim() ||
        'Chung';

      return {
        id: String(c.id),
        setId: setIdStr,
        setTitle: parentSet?.title || c.setTitle || '',
        topicName: setIdStr ? topicName : 'Kho thẻ lẻ',
        targetPosition: parentSet?.targetPosition || c.targetPosition || 'ALL',
        term: c.term || c.frontQuestion || '',
        definition: c.definition || c.backAnswer || '',
        sortOrder: c.sortOrder ?? idx + 1,
      };
    });
  }, [allCards, setByIdMap]);

  const cardsBySetId = useMemo(() => {
    const record: Record<string, FlashcardDisplayCard[]> = {};
    normalizedCards.forEach((card) => {
      if (!card.setId) return;
      if (!record[card.setId]) {
        record[card.setId] = [];
      }
      record[card.setId].push(card);
    });
    Object.values(record).forEach((list) =>
      list.sort((a, b) => a.sortOrder - b.sortOrder)
    );
    return record;
  }, [normalizedCards]);

  const cardCountBySetId = useMemo(() => {
    const counts: Record<string, number> = {};
    sets.forEach((s) => {
      const id = String(s.id);
      const loadedCards = cardsBySetId[id];
      counts[id] =
        !isLoadingCards && loadedCards !== undefined
          ? loadedCards.length
          : (s.total ?? s.cardsCount ?? 0);
    });
    return counts;
  }, [sets, cardsBySetId, isLoadingCards]);

  const unassignedCards = useMemo(
    () => normalizedCards.filter((c) => !c.setId),
    [normalizedCards]
  );

  const topicGroups = useMemo<FlashcardTopicGroup[]>(() => {
    const groupMap = new Map<string, FlashcardTopicGroup>();

    sets.forEach((set) => {
      const rawTopic = set.topic?.trim() || 'Chung';
      const groupKey = rawTopic.toLowerCase();
      const setCardCount = cardCountBySetId[String(set.id)] ?? set.total ?? 0;
      const setAttempts = set.attemptCount ?? 0;

      const existing = groupMap.get(groupKey);
      if (!existing) {
        groupMap.set(groupKey, {
          key: groupKey,
          name: rawTopic,
          sets: [set],
          totalCards: setCardCount,
          totalAttempts: setAttempts,
          positions:
            set.targetPosition && set.targetPosition !== 'ALL'
              ? [set.targetPosition]
              : [],
        });
      } else {
        existing.sets.push(set);
        existing.totalCards += setCardCount;
        existing.totalAttempts += setAttempts;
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
      key: UNASSIGNED_TOPIC_KEY,
      name: 'Kho thẻ lẻ',
      isUnassigned: true,
      sets: [],
      totalCards: unassignedCards.length,
      totalAttempts: 0,
      positions: [],
    });

    return list;
  }, [sets, cardCountBySetId, unassignedCards.length]);

  // Auto-select initial valid group when data arrives
  useEffect(() => {
    if (isLoadingSets) return;

    const regularGroups = topicGroups.filter((g) => !g.isUnassigned);
    const currentExists = topicGroups.some((g) => g.key === selectedGroupKey);

    if (!selectedGroupKey || !currentExists) {
      if (regularGroups.length > 0) {
        const firstGroup = regularGroups[0];
        setSelectedGroupKey(firstGroup.key);
        setSelectedSetId(firstGroup.sets[0] ? String(firstGroup.sets[0].id) : 'ALL');
      } else if (unassignedCards.length > 0) {
        setSelectedGroupKey(UNASSIGNED_TOPIC_KEY);
        setSelectedSetId('ALL');
      }
    }
  }, [isLoadingSets, topicGroups, selectedGroupKey, unassignedCards.length]);

  const activeGroup = useMemo(
    () => topicGroups.find((g) => g.key === selectedGroupKey) || null,
    [topicGroups, selectedGroupKey]
  );
  // Tổng số bộ flashcard
  const totalFlashcardSets = sets.length;

  // Tổng số chủ đề, bỏ nhóm "Kho thẻ lẻ"
  const totalFlashcardTopics = topicGroups.filter(
    (group) => group.key !== UNASSIGNED_TOPIC_KEY
  ).length;

  // Tổng số flashcard đã tải
  const totalFlashcardCards = allCards.length;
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
      setSelectedSetId(activeGroup.sets[0] ? String(activeGroup.sets[0].id) : 'ALL');
    }
  }, [activeGroup, selectedSetId]);

  const activeSet = useMemo(() => {
    if (!activeGroup || activeGroup.isUnassigned || selectedSetId === 'ALL') {
      return null;
    }
    return activeGroup.sets.find((s) => String(s.id) === selectedSetId) || null;
  }, [activeGroup, selectedSetId]);

  // Filtered Cards for Column 3
  const filteredCards = useMemo<FlashcardDisplayCard[]>(() => {
    if (!activeGroup) return [];

    let baseCards: FlashcardDisplayCard[] = [];
    if (activeGroup.isUnassigned) {
      baseCards = unassignedCards;
    } else if (selectedSetId !== 'ALL') {
      baseCards = cardsBySetId[selectedSetId] || [];
    } else {
      activeGroup.sets.forEach((s) => {
        const list = cardsBySetId[String(s.id)] || [];
        baseCards.push(...list);
      });
    }

    const localQ = cardSearchQuery.trim().toLowerCase();
    if (!localQ) return baseCards;

    return baseCards.filter(
      (c) =>
        c.term.toLowerCase().includes(localQ) ||
        c.definition.toLowerCase().includes(localQ) ||
        c.setTitle.toLowerCase().includes(localQ)
    );
  }, [activeGroup, unassignedCards, selectedSetId, cardsBySetId, cardSearchQuery]);

  // ==========================================
  // INTERACTION HANDLERS
  // ==========================================
  const handleSelectGroup = (groupKey: string) => {
    setSelectedGroupKey(groupKey);
    const targetGroup = topicGroups.find((g) => g.key === groupKey);
    if (targetGroup && !targetGroup.isUnassigned && targetGroup.sets.length > 0) {
      setSelectedSetId(String(targetGroup.sets[0].id));
    } else {
      setSelectedSetId('ALL');
    }
    setCardSearchQuery('');
    setCardsCurrentPage(0);
  };

  const handleSelectSet = (setId: string) => {
    setSelectedSetId(setId);
    setCardsCurrentPage(0);
  };

  const handleNavigateToCreateSet = (prefillTopic?: string) => {
    const topicToPass =
      prefillTopic ||
      (activeGroup && !activeGroup.isUnassigned ? activeGroup.name : undefined);
    const posToPass =
      activeGroup && !activeGroup.isUnassigned ? activeGroup.positions[0] : undefined;

    navigate('/flashcards/sets/new', {
      state: topicToPass
        ? { topic: topicToPass, targetPosition: posToPass }
        : undefined,
    });
  };

  const handleRequestDeleteSet = (set: FlashcardSetItem) => {
    if ((set.attemptCount ?? 0) > 0) {
      setFeedbackModal({
        type: 'warning',
        title: 'Không thể xóa bộ flashcard',
        message: `Bộ flashcard "${set.title}" đã có lượt tham gia học tập của ứng viên nên không thể xóa để bảo toàn dữ liệu lịch sử.`,
        confirmText: 'Đã hiểu',
      });
      return;
    }

    setFeedbackModal({
      type: 'danger',
      title: 'Xác nhận xóa bộ flashcard',
      message: `Bạn có chắc chắn muốn xóa bộ thẻ "${set.title}"? Tất cả các thẻ thuộc bộ này sẽ bị xóa khỏi hệ thống.`,
      cancelVariant: 'secondary',
      confirmText: 'Xác nhận xóa bộ thẻ',
      confirmVariant: 'danger',
      onCancel: () => setFeedbackModal(null),
      onConfirm: async () => {
        setFeedbackModal((prev) => (prev ? { ...prev, isLoading: true } : null));
        try {
          await adminLearningService.deleteFlashcardSet(set.id);
          setFeedbackModal(null);
          await reloadDashboardData();
        } catch (err) {
          console.error('Failed to delete set:', err);
          setFeedbackModal({
            type: 'danger',
            title: 'Xóa bộ flashcard thất bại',
            message:
              'Đã xảy ra lỗi khi xóa bộ flashcard này. Vui lòng kiểm tra lại kết nối hoặc thử lại sau.',
            confirmText: 'Đóng',
          });
        }
      },
    });
  };

  const handleRequestDeleteCard = (card: FlashcardDisplayCard) => {
    if (card.setId) {
      const currentSetCount = cardCountBySetId[card.setId] ?? 0;
      if (currentSetCount <= 5) {
        setFeedbackModal({
          type: 'warning',
          title: 'Không thể xóa thẻ',
          message: `Chủ đề "${card.setTitle}" hiện có ${currentSetCount} thẻ. Mỗi bộ flashcard bắt buộc có tối thiểu 5 thẻ để đảm bảo chất lượng học tập.`,
          confirmText: 'Đã hiểu',
        });
        return;
      }
    }

    setFeedbackModal({
      type: 'danger',
      title: 'Xác nhận xóa thẻ học',
      message: `Bạn có chắc chắn muốn xóa thẻ "${card.term.slice(0, 90)}${card.term.length > 90 ? '...' : ''}" khỏi hệ thống?`,
      cancelVariant: 'secondary',
      confirmText: 'Xóa thẻ',
      confirmVariant: 'danger',
      onCancel: () => setFeedbackModal(null),
      onConfirm: async () => {
        setFeedbackModal((prev) => (prev ? { ...prev, isLoading: true } : null));
        try {
          await adminLearningService.deleteFlashcard(card.id);
          setFeedbackModal(null);
          await reloadDashboardData();
        } catch (err) {
          console.error('Failed to delete flashcard:', err);
          setFeedbackModal({
            type: 'danger',
            title: 'Xóa thẻ thất bại',
            message: 'Không thể xóa thẻ học này. Vui lòng thử lại sau.',
            confirmText: 'Đóng',
          });
        }
      },
    });
  };

  const handleImportCards = async (
    file: File,
    summary?: { removedDuplicatesCount?: number }
  ) => {
    const result = await adminLearningService.importFlashcards(file);

    setFeedbackModal({
      type: 'success',
      title: 'Nhập dữ liệu thành công',
      message: (
        <div className="space-y-3 text-xs">
          <div className="rounded-xl bg-[#F8FAFC] p-3 space-y-1.5 border border-[#E2E8F0]">
            <div className="flex items-center justify-between">
              <span className="text-[#64748B]">Số bộ thẻ đã tạo:</span>
              <span className="font-bold text-[#0F172A]">
                {result.data?.setsCreated || 0} bộ
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#2563EB]">Số flashcard đã tạo:</span>
              <span className="font-bold text-[#2563EB]">
                {result.data?.flashcardsCreated || 0} thẻ
              </span>
            </div>
            {summary?.removedDuplicatesCount ? (
              <div className="flex items-center justify-between text-amber-600">
                <span>Dòng trùng lặp đã loại bỏ:</span>
                <span className="font-bold">{summary.removedDuplicatesCount} dòng</span>
              </div>
            ) : null}
          </div>
        </div>
      ),
      confirmText: 'Hoàn tất',
    });

    await reloadDashboardData();
  };

  const hasAnyData = sets.length > 0 || unassignedCards.length > 0;

  return (
    <div className="space-y-3.5 max-w-[1440px] mx-auto">
      {/* Compact Page Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] border border-[#DBEAFE] flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-[#2563EB]" strokeWidth={2.2} />
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-[22px] font-extrabold tracking-tight text-[#0F172A] leading-tight">
              Kho Flashcard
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
            onClick={() => handleNavigateToCreateSet()}
            className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span>Tạo bộ thẻ mới</span>
          </button>
        </div>
      </header>
      <FlashcardStats
        totalSets={totalFlashcardSets}
        totalTopics={totalFlashcardTopics}
        totalCards={totalFlashcardCards}
      />
      {/* Main 3-Column Workspace: 24% / 27% / 49% */}
      {!isLoadingSets && !isLoadingCards && !hasAnyData ? (
        <section className="bg-white rounded-2xl border border-[#E2E8F0] p-10 text-center flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-xl bg-[#EEF4FF] border border-[#DBEAFE] flex items-center justify-center mb-3">
            <Layers className="w-5 h-5 text-[#2563EB]" />
          </div>
          <h2 className="text-[15px] font-bold text-[#0F172A]">
            Chưa có bộ thẻ Flashcard nào
          </h2>
          <p className="mt-1 text-xs text-[#64748B] max-w-md">
            Bắt đầu xây dựng ngân hàng Flashcard bằng cách nhập từ file Excel hoặc tạo bộ thẻ mới.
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
              onClick={() => handleNavigateToCreateSet()}
              className="h-9 px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs font-bold text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tạo bộ thẻ mới</span>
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
          <FlashcardTopicSidebar
            groups={topicGroups}
            selectedGroupKey={selectedGroupKey}
            onSelectGroup={handleSelectGroup}
            isLoading={isLoadingSets}
          />

          {/* Column 2 (27%): Selected Topic Overview & Sub-topics (Hidden for Kho thẻ lẻ) */}
          {!activeGroup?.isUnassigned && (
            <FlashcardTopicDetailColumn
              group={activeGroup}
              selectedSetId={selectedSetId}
              cardCountBySetId={cardCountBySetId}
              onSelectSet={handleSelectSet}
              onEditSet={(setId) => navigate(`/flashcards/sets/${setId}`)}
              onDeleteSet={handleRequestDeleteSet}
              onCreateSetInTopic={(topicName) => handleNavigateToCreateSet(topicName)}
              onCreateStandaloneCard={() => navigate('/flashcards/cards/new')}
            />
          )}

          {/* Column 3 (49% or 76% for Kho thẻ lẻ): Flashcards List, Search, Sort & Pagination */}
          <FlashcardCardsListColumn
            group={activeGroup}
            activeSet={activeSet}
            cards={filteredCards}
            searchQuery={cardSearchQuery}
            onSearchChange={(val) => {
              setCardSearchQuery(val);
              setCardsCurrentPage(0);
            }}
            sortMode={cardSortMode}
            onSortModeChange={(mode) => {
              setCardSortMode(mode);
              setCardsCurrentPage(0);
            }}
            currentPage={cardsCurrentPage}
            pageSize={CARDS_PAGE_SIZE}
            onPageChange={setCardsCurrentPage}
            isLoading={isLoadingSets || isLoadingCards}
            onPreviewCard={(card, list) => {
              const idx = list.findIndex((item) => item.id === card.id);
              setPreviewState({
                cards: list,
                initialIndex: idx >= 0 ? idx : 0,
              });
            }}
            onEditCard={(card) => navigate(`/flashcards/cards/${card.id}`)}
            onDeleteCard={handleRequestDeleteCard}
            onOpenSetDetail={(setId) => navigate(`/flashcards/sets/${setId}`)}
            onCreateStandaloneCard={() => navigate('/flashcards/cards/new')}
          />
        </div>
      )}

      {/* Excel Import Modal */}
      <FlashcardImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportCards}
      />

      {/* Quick Flip Card Preview Modal */}
      <FlashcardQuickPreviewModal
        isOpen={Boolean(previewState)}
        onClose={() => setPreviewState(null)}
        cards={previewState?.cards || []}
        initialIndex={previewState?.initialIndex ?? 0}
        onEditCard={(card) => navigate(`/flashcards/cards/${card.id}`)}
      />

      {/* Shared Confirmation & Feedback Modal */}
      <FlashcardFeedbackModal
        isOpen={Boolean(feedbackModal)}
        onClose={() => setFeedbackModal(null)}
        type={feedbackModal?.type || 'info'}
        title={feedbackModal?.title || ''}
        message={feedbackModal?.message}
        confirmText={feedbackModal?.confirmText || 'Đã hiểu'}
        confirmVariant={feedbackModal?.confirmVariant || 'primary'}
        onConfirm={feedbackModal?.onConfirm || (() => setFeedbackModal(null))}
        cancelText={feedbackModal?.cancelText}
        cancelVariant={feedbackModal?.cancelVariant}
        onCancel={feedbackModal?.onCancel || (() => setFeedbackModal(null))}
        isLoading={feedbackModal?.isLoading}
      />
    </div>
  );
};
