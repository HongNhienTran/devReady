import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Library, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { adminLearningService } from '@/services/adminLearningService';
import { FlashcardSetItem, FlashcardItem } from '@/types';
import { FlashcardImportModal } from '@/components/flashcards/FlashcardImportModal';
import { FlashcardTopTabs } from '@/components/flashcards/FlashcardTopTabs';
import {
  FlashcardSetsFilterBar,
  SortOption,
} from '@/components/flashcards/FlashcardSetsFilterBar';
import { FlashcardSetCard } from '@/components/flashcards/FlashcardSetCard';
import {
  FlashcardCardsFilterBar,
  CardSortOption,
} from '@/components/flashcards/FlashcardCardsFilterBar';
import { FlashcardSingleCardItem } from '@/components/flashcards/FlashcardSingleCardItem';
import { FlashcardSingleCardModal } from '@/components/flashcards/FlashcardSingleCardModal';
import {
  FlashcardFeedbackModal,
  FlashcardFeedbackType,
} from '@/components/flashcards/FlashcardFeedbackModal';

export const FlashcardsManagePage: React.FC = () => {
  const navigate = useNavigate();

  // Tab Management: 'SETS' (Quản lý Bộ) vs 'CARDS' (Kho Thẻ Lẻ)
  const [activeTab, setActiveTab] = useState<'SETS' | 'CARDS'>('SETS');

  // ==========================================
  // FLASHCARD SETS STATE
  // ==========================================
  const [sets, setSets] = useState<FlashcardSetItem[]>([]);
  const [isLoadingSets, setIsLoadingSets] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [submittedSearchQuery, setSubmittedSearchQuery] = useState('');
  const [topicOptions, setTopicOptions] = useState<string[]>([]);
  const [positionOptions, setPositionOptions] = useState<string[]>([]);
  const [selectedTopic, setSelectedTopic] = useState('ALL');
  const [selectedPosition, setSelectedPosition] = useState('ALL');
  const [sortBy, setSortBy] = useState<SortOption>('NEWEST');
  const [setsRefreshKey, setSetsRefreshKey] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [pageSize] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);

  // 1 Modal duy nhất dùng chung cho mọi xác nhận xóa, cảnh báo & thông báo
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

  // Import Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  // ==========================================
  // INDIVIDUAL CARDS STATE
  // ==========================================
  const [allCards, setAllCards] = useState<FlashcardItem[]>([]);
  const [isLoadingCards, setIsLoadingCards] = useState(true);
  const [cardSearchQuery, setCardSearchQuery] = useState('');
  const [cardSelectedTech, setCardSelectedTech] = useState('ALL');
  const [cardSelectedPosition, setCardSelectedPosition] = useState('ALL');
  const [cardSelectedLevel, setCardSelectedLevel] = useState('ALL');
  const [cardSortBy, setCardSortBy] = useState<CardSortOption>('NEWEST');
  const [cardsRefreshKey, setCardsRefreshKey] = useState(0);
  const [cardsCurrentPage, setCardsCurrentPage] = useState(0);
  const [cardsPageSize] = useState(8);
  const [cardsTotalPages, setCardsTotalPages] = useState(1);
  const [cardsTotalElements, setCardsTotalElements] = useState(0);

  // Single Card Create/Edit Modal
  const [isSingleCardModalOpen, setIsSingleCardModalOpen] = useState(false);
  const [editingSingleCard, setEditingSingleCard] = useState<Partial<FlashcardItem> | null>(null);

  // ==========================================
  // LOAD DATA
  // ==========================================
  const loadFlashcardSets = useCallback(async () => {
    setIsLoadingSets(true);
    try {
      const res = await adminLearningService.getFlashcardSets({
        page: currentPage,
        size: pageSize,
        search: submittedSearchQuery.trim() || undefined,
        topic: selectedTopic === 'ALL' ? undefined : selectedTopic,
        position: selectedPosition === 'ALL' ? undefined : selectedPosition,
        sort: sortBy,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setSets(list);
        setTotalElements(res.data.totalElements ?? list.length);
        setTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load flashcard sets:', e);
      setSets([]);
    } finally {
      setIsLoadingSets(false);
    }
  }, [currentPage, pageSize, submittedSearchQuery, selectedTopic, selectedPosition, sortBy, setsRefreshKey]);

  useEffect(() => {
    loadFlashcardSets();
  }, [loadFlashcardSets]);

  const loadFilterOptions = useCallback(async () => {
    try {
      const response = await adminLearningService.getFlashcardFilterOptions();
      setTopicOptions(response.data?.technologies ?? []);
      setPositionOptions(response.data?.positions ?? []);
    } catch (error) {
      console.error('Failed to load flashcard filter options from database:', error);
    }
  }, []);

  useEffect(() => {
    loadFilterOptions();
  }, [loadFilterOptions]);

  // Reset to page 0 when sort changes
  useEffect(() => {
    setCurrentPage(0);
  }, [sortBy]);

  // Reset to page 0 when filters change
  useEffect(() => {
    setCurrentPage(0);
  }, [selectedTopic, selectedPosition]);

  const loadIndividualCards = useCallback(async () => {
    setIsLoadingCards(true);
    try {
      const res = await adminLearningService.getFlashcards({
        page: cardsCurrentPage,
        size: cardsPageSize,
        tech: cardSelectedTech === 'ALL' ? undefined : cardSelectedTech,
        level: cardSelectedLevel === 'ALL' ? undefined : cardSelectedLevel,
      });

      if (res.data) {
        const list = res.data.content || res.data.items || [];
        setAllCards(list);
        setCardsTotalElements(res.data.totalElements ?? list.length);
        setCardsTotalPages(res.data.totalPages ?? 1);
      }
    } catch (e) {
      console.error('Failed to load cards:', e);
      setAllCards([]);
    } finally {
      setIsLoadingCards(false);
    }
  }, [cardsCurrentPage, cardsPageSize, cardSelectedTech, cardSelectedLevel, cardsRefreshKey]);

  useEffect(() => {
    loadIndividualCards();
  }, [loadIndividualCards]);

  const handleRefreshSets = () => {
    setSearchQuery('');
    setSubmittedSearchQuery('');
    setSelectedTopic('ALL');
    setSelectedPosition('ALL');
    setSortBy('NEWEST');
    setCurrentPage(0);
    setSetsRefreshKey((key) => key + 1);
    loadFilterOptions();
  };

  const handleRefreshCards = () => {
    setCardSearchQuery('');
    setCardSelectedTech('ALL');
    setCardSelectedPosition('ALL');
    setCardSortBy('NEWEST');
    setCardsCurrentPage(0);
    setCardsRefreshKey((key) => key + 1);
    loadFilterOptions();
  };

  // Filtered & Sorted Cards for Tab 2
  const sortedAndFilteredCards = useMemo(() => {
    let list = [...allCards];

    if (cardSearchQuery.trim()) {
      const q = cardSearchQuery.toLowerCase();
      list = list.filter((c) => {
        const termStr = (c.term || c.frontQuestion || '').toLowerCase();
        const defStr = (c.definition || c.backAnswer || '').toLowerCase();
        const techStr = (c.tech || c.technology || '').toLowerCase();
        const setStr = (c.setTitle || '').toLowerCase();
        return termStr.includes(q) || defStr.includes(q) || techStr.includes(q) || setStr.includes(q);
      });
    }

    if (cardSelectedPosition !== 'ALL') {
      const posQ = cardSelectedPosition.toLowerCase();
      list = list.filter((c) => {
        const posStr = (c.targetPosition || c.level || '').toLowerCase();
        return posStr.includes(posQ);
      });
    }

    switch (cardSortBy) {
      case 'TERM_AZ':
        return list.sort((a, b) =>
          (a.term || a.frontQuestion || '').localeCompare(b.term || b.frontQuestion || '')
        );
      case 'TERM_ZA':
        return list.sort((a, b) =>
          (b.term || b.frontQuestion || '').localeCompare(a.term || a.frontQuestion || '')
        );
      case 'OLDEST':
        return list.reverse();
      case 'NEWEST':
      default:
        return list;
    }
  }, [allCards, cardSearchQuery, cardSelectedPosition, cardSortBy]);

  // Handlers
  const handleNavigateToCreateSet = () => {
    navigate('/flashcards/sets/new');
  };

  const handleOpenAddNewCard = () => {
    setEditingSingleCard({
      term: '',
      frontQuestion: '',
      definition: '',
      backAnswer: '',
      tech: 'Java',
      technology: 'Java',
    });
    setIsSingleCardModalOpen(true);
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
          loadFlashcardSets();
        } catch (err) {
          console.error('Failed to delete set:', err);
          setFeedbackModal({
            type: 'danger',
            title: 'Xóa bộ flashcard thất bại',
            message: 'Đã xảy ra lỗi khi xóa bộ flashcard này. Vui lòng kiểm tra lại kết nối hoặc thử lại sau.',
            confirmText: 'Đóng',
          });
        }
      },
    });
  };

  const handleSaveSingleCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const termVal = editingSingleCard?.term || editingSingleCard?.frontQuestion || '';
    const defVal = editingSingleCard?.definition || editingSingleCard?.backAnswer || '';
    const techVal = editingSingleCard?.tech || editingSingleCard?.technology || 'Java';

    if (!termVal.trim() || !defVal.trim()) {
      setFeedbackModal({
        type: 'warning',
        title: 'Thông tin thẻ chưa đầy đủ',
        message: 'Vui lòng nhập đầy đủ thuật ngữ (mặt trước) và giải thích (mặt sau) trước khi lưu thẻ flashcard.',
        confirmText: 'Tiếp tục nhập',
      });
      return;
    }

    try {
      const payload: FlashcardItem = {
        id: editingSingleCard?.id || '',
        frontQuestion: termVal,
        backAnswer: defVal,
        term: termVal,
        definition: defVal,
        technology: techVal,
        tech: techVal,
      };

      const isEdit = Boolean(editingSingleCard?.id);

      if (isEdit) {
        await adminLearningService.updateFlashcard(editingSingleCard!.id!, payload);
      } else {
        await adminLearningService.createFlashcard(payload);
      }
      setIsSingleCardModalOpen(false);
      setEditingSingleCard(null);
      await loadIndividualCards();

      setFeedbackModal({
        type: 'success',
        title: isEdit ? 'Cập nhật thẻ thành công' : 'Thêm thẻ thành công',
        message: '',
        confirmText: 'Đóng',
        onConfirm: () => setFeedbackModal(null),
      });
    } catch (err) {
      console.error('Failed to save flashcard:', err);
      setFeedbackModal({
        type: 'danger',
        title: 'Lưu thẻ flashcard thất bại',
        message: 'Không thể lưu thẻ flashcard vào hệ thống. Vui lòng kiểm tra lại kết nối hoặc thử lại sau.',
        confirmText: 'Đóng',
      });
    }
  };

  const handleImportCards = async (file: File, summary?: { removedDuplicatesCount?: number }) => {
    try {
      const result = await adminLearningService.importFlashcards(file);

      setFeedbackModal({
        type: 'success',
        title: 'Nhập dữ liệu thành công',
        message: (
          <div className="space-y-3 text-sm">
            <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 space-y-2 border border-slate-200 dark:border-slate-700 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Số bộ thẻ đã tạo:</span>
                <span className="font-bold text-slate-900 dark:text-white">
                  {result.data?.setsCreated || 0} bộ
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-emerald-500">Số flashcard đã tạo:</span>
                <span className="font-bold text-emerald-600">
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
      await Promise.all([loadFlashcardSets(), loadIndividualCards()]);
    } catch (err: any) {
      console.error('Failed to import cards:', err);
      throw err;
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Tabs & Actions */}
      <FlashcardTopTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalSets={totalElements}
        totalCards={cardsTotalElements}
        onOpenImportModal={() => setIsImportModalOpen(true)}
        onOpenCreateSetModal={handleNavigateToCreateSet}
        onAddNewCard={handleOpenAddNewCard}
      />

      {/* ========================================== */}
      {/* TAB 1: QUẢN LÝ BỘ THẺ (FLASHCARD SETS)     */}
      {/* ========================================== */}
      <div className={activeTab === 'SETS' ? 'space-y-6 block' : 'hidden'}>
        <div className="space-y-6">
          <FlashcardSetsFilterBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearch={() => {
              setSubmittedSearchQuery(searchQuery.trim());
              setCurrentPage(0);
            }}
            onClear={() => {
              setSearchQuery('');
              setSubmittedSearchQuery('');
              setCurrentPage(0);
            }}
            topics={topicOptions}
            positions={positionOptions}
            selectedTopic={selectedTopic}
            onTopicChange={(val) => {
              setSelectedTopic(val);
              setCurrentPage(0);
            }}
            selectedPosition={selectedPosition}
            onPositionChange={(val) => {
              setSelectedPosition(val);
              setCurrentPage(0);
            }}
            sortBy={sortBy}
            onSortChange={setSortBy}
            onRefresh={handleRefreshSets}
          />

          {/* Sets Grid */}
          {isLoadingSets && sets.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              <p className="text-xs font-semibold text-slate-500">Đang tải danh sách bộ flashcard...</p>
            </div>
          ) : sets.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
              <Layers className="h-12 w-12 text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-slate-800">Không tìm thấy bộ flashcard nào</h3>
              <p className="mt-1 text-xs text-slate-500 max-w-sm">
                Không có bộ flashcard nào phù hợp với bộ lọc tìm kiếm. Hãy thử đổi từ khóa hoặc tạo bộ mới.
              </p>
              <Button
                variant="primary"
                onClick={handleNavigateToCreateSet}
                className="mt-4 text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <span>Tạo bộ thẻ mới ngay </span>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {sets.map((set) => (
                <FlashcardSetCard
                  key={set.id}
                  set={set}
                  onNavigateDetail={(id) => navigate(`/flashcards/sets/${id}`)}
                  onDelete={handleRequestDeleteSet}
                />
              ))}
            </div>
          )}

          {/* Sets Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-xs text-slate-500">
                Hiển thị trang <strong>{currentPage + 1}</strong> / {totalPages} (Tổng cộng{' '}
                {totalElements} bộ thẻ)
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage === 0}
                  onClick={() => setCurrentPage((p) => Math.max(0, p - 1))}
                  className="cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <ChevronLeft className="h-3.5 w-3.5" /> Trước
                  </span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages - 1}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages - 1, p + 1))}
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
      </div>

      {/* ========================================== */}
      {/* TAB 2: KHO THẺ LẺ (INDIVIDUAL CARD POOL)   */}
      {/* ========================================== */}
      <div className={activeTab === 'CARDS' ? 'space-y-6 block' : 'hidden'}>
        <div className="space-y-6">
          <FlashcardCardsFilterBar
            searchQuery={cardSearchQuery}
            onSearchChange={(val) => {
              setCardSearchQuery(val);
              setCardsCurrentPage(0);
            }}
            topics={topicOptions}
            positions={positionOptions}
            selectedTech={cardSelectedTech}
            onTechChange={(val) => {
              setCardSelectedTech(val);
              setCardsCurrentPage(0);
            }}
            selectedPosition={cardSelectedPosition}
            onPositionChange={(val) => {
              setCardSelectedPosition(val);
              setCardsCurrentPage(0);
            }}
            selectedLevel={cardSelectedLevel}
            onLevelChange={(val) => {
              setCardSelectedLevel(val);
              setCardsCurrentPage(0);
            }}
            sortBy={cardSortBy}
            onSortChange={setCardSortBy}
            onRefresh={handleRefreshCards}
          />

          {/* Cards Grid */}
          {isLoadingCards && allCards.length === 0 ? (
            <div className="flex h-64 flex-col items-center justify-center gap-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              <p className="text-xs font-semibold text-slate-500">Đang tải danh sách thẻ...</p>
            </div>
          ) : sortedAndFilteredCards.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-white p-12 text-center">
              <Library className="h-12 w-12 text-slate-300 mb-3" />
              <h3 className="text-base font-bold text-slate-800">Chưa có thẻ flashcard nào</h3>
              <p className="mt-1 text-xs text-slate-500">
                Thêm thẻ mới hoặc nhập từ file để làm phong phú kho thẻ.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {sortedAndFilteredCards.map((card) => (
                <FlashcardSingleCardItem
                  key={card.id}
                  card={card}
                  onEdit={(c) => {
                    setEditingSingleCard(c);
                    setIsSingleCardModalOpen(true);
                  }}
                />
              ))}
            </div>
          )}

          {/* Cards Pagination */}
          {cardsTotalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200 pt-4">
              <span className="text-xs text-slate-500">
                Trang {cardsCurrentPage + 1} / {cardsTotalPages}
              </span>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={cardsCurrentPage === 0}
                  onClick={() => setCardsCurrentPage((p) => Math.max(0, p - 1))}
                  className="cursor-pointer"
                >
                  Trước
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={cardsCurrentPage >= cardsTotalPages - 1}
                  onClick={() => setCardsCurrentPage((p) => Math.min(cardsTotalPages - 1, p + 1))}
                  className="cursor-pointer"
                >
                  Sau
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* MODALS */}
      <FlashcardSingleCardModal
        isOpen={isSingleCardModalOpen}
        onClose={() => setIsSingleCardModalOpen(false)}
        onSubmit={handleSaveSingleCard}
        card={editingSingleCard}
        onCardChange={setEditingSingleCard}
      />

      <FlashcardImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportCards}
      />

      {/* 1 Modal duy nhất tái sử dụng cho toàn bộ thông báo, cảnh báo, xác nhận & xóa */}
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
