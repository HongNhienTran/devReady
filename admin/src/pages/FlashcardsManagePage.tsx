import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Layers, Library, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { adminLearningService } from '@/services/adminLearningService';
import { FlashcardSetItem, FlashcardCardItem, FlashcardItem } from '@/types';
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
import { FlashcardCreateSetModal } from '@/components/flashcards/FlashcardCreateSetModal';
import { FlashcardQuickCreateModal } from '@/components/flashcards/detail/FlashcardQuickCreateModal';
import { FlashcardSingleCardModal } from '@/components/flashcards/FlashcardSingleCardModal';
import { FlashcardDeleteModal } from '@/components/flashcards/FlashcardDeleteModal';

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

  // Create Set Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isQuickCreateModalOpen, setIsQuickCreateModalOpen] = useState(false);
  const [setTitle, setSetTitle] = useState('');
  const [setTopic, setSetTopic] = useState('Java');
  const [setTargetPosition, setSetTargetPosition] = useState('BACKEND_DEVELOPER');
  const [cardsInNewSet, setCardsInNewSet] = useState<FlashcardCardItem[]>([
    { term: '', definition: '', sortOrder: 1 },
    { term: '', definition: '', sortOrder: 2 },
    { term: '', definition: '', sortOrder: 3 },
    { term: '', definition: '', sortOrder: 4 },
    { term: '', definition: '', sortOrder: 5 },
  ]);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmittingSet, setIsSubmittingSet] = useState(false);

  // Delete Set Confirmation
  const [deletingSet, setDeletingSet] = useState<FlashcardSetItem | null>(null);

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
  const [cardSortBy, setCardSortBy] = useState<CardSortOption>('NEWEST');
  const [cardsRefreshKey, setCardsRefreshKey] = useState(0);
  const [cardsCurrentPage, setCardsCurrentPage] = useState(0);
  const [cardsPageSize] = useState(8);
  const [cardsTotalPages, setCardsTotalPages] = useState(1);
  const [cardsTotalElements, setCardsTotalElements] = useState(0);

  // Single Card Create/Edit Modal
  const [isSingleCardModalOpen, setIsSingleCardModalOpen] = useState(false);
  const [editingSingleCard, setEditingSingleCard] = useState<Partial<FlashcardItem> | null>(null);
  const [deletingCardId, setDeletingCardId] = useState<string | null>(null);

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
  }, [cardsCurrentPage, cardsPageSize, cardSelectedTech, cardsRefreshKey]);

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
  const handleQuickCreateSet = async (payload: { title: string; topic: string; targetPosition: string }) => {
    navigate('/flashcards/sets/new', {
      state: {
        title: payload.title.trim(),
        topic: payload.topic,
        targetPosition: payload.targetPosition,
      },
    });
  };

  const handleOpenQuickCreateModal = () => {
    setIsQuickCreateModalOpen(true);
  };

  const handleOpenCreateSetModal = () => {
    setSetTitle('');
    setSetTopic('Java');
    setSetTargetPosition('BACKEND_DEVELOPER');
    setCardsInNewSet([
      { term: '', definition: '', sortOrder: 1 },
      { term: '', definition: '', sortOrder: 2 },
      { term: '', definition: '', sortOrder: 3 },
      { term: '', definition: '', sortOrder: 4 },
      { term: '', definition: '', sortOrder: 5 },
    ]);
    setFormError(null);
    setIsCreateModalOpen(true);
  };

  const handleCreateSetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!setTitle.trim()) {
      setFormError('Vui lòng nhập tiêu đề bộ thẻ.');
      return;
    }
    if (cardsInNewSet.length < 5) {
      setFormError('Một bộ thẻ yêu cầu tối thiểu 5 thẻ flashcard.');
      return;
    }
    const hasEmpty = cardsInNewSet.some((c) => !c.term.trim() || !c.definition.trim());
    if (hasEmpty) {
      setFormError('Vui lòng điền đầy đủ thuật ngữ và định nghĩa cho tất cả các thẻ.');
      return;
    }

    setIsSubmittingSet(true);
    setFormError(null);
    try {
      const res = await adminLearningService.createFlashcardSet({
        title: setTitle.trim(),
        topic: setTopic,
        targetPosition: setTargetPosition,
        cards: cardsInNewSet.map((c, i) => ({
          term: c.term.trim(),
          definition: c.definition.trim(),
          sortOrder: i + 1,
        })),
      });

      if (res.data?.id) {
        setIsCreateModalOpen(false);
        navigate(`/flashcards/sets/${res.data.id}`);
      } else {
        setIsCreateModalOpen(false);
        loadFlashcardSets();
      }
    } catch (err: any) {
      console.error('Failed to create set:', err);
      setFormError(err.message || 'Tạo bộ thẻ thất bại. Vui lòng thử lại.');
    } finally {
      setIsSubmittingSet(false);
    }
  };

  const handleConfirmDeleteSet = async () => {
    if (!deletingSet) return;
    if ((deletingSet.attemptCount ?? 0) > 0) {
      setDeletingSet(null);
      alert('Không thể xóa bộ flashcard đã có lượt tham gia.');
      return;
    }
    try {
      await adminLearningService.deleteFlashcardSet(deletingSet.id);
      setDeletingSet(null);
      loadFlashcardSets();
    } catch (err) {
      console.error('Failed to delete set:', err);
      alert('Không thể xóa bộ flashcard. Vui lòng thử lại.');
    }
  };

  const handleSaveSingleCard = async (e: React.FormEvent) => {
    e.preventDefault();
    const termVal = editingSingleCard?.term || editingSingleCard?.frontQuestion || '';
    const defVal = editingSingleCard?.definition || editingSingleCard?.backAnswer || '';
    const techVal = editingSingleCard?.tech || editingSingleCard?.technology || 'Java';

    if (!termVal.trim() || !defVal.trim()) {
      alert('Vui lòng nhập đầy đủ thuật ngữ và định nghĩa');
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

      if (editingSingleCard?.id) {
        await adminLearningService.updateFlashcard(editingSingleCard.id, payload);
      } else {
        await adminLearningService.createFlashcard(payload);
      }
      setIsSingleCardModalOpen(false);
      setEditingSingleCard(null);
      loadIndividualCards();
    } catch (err) {
      console.error('Failed to save flashcard:', err);
      alert('Không thể lưu thẻ flashcard. Vui lòng thử lại.');
    }
  };

  const handleConfirmDeleteCard = async () => {
    if (!deletingCardId) return;
    try {
      await adminLearningService.deleteFlashcard(deletingCardId);
      setDeletingCardId(null);
      loadIndividualCards();
    } catch (err) {
      console.error('Failed to delete flashcard:', err);
      alert('Không thể xóa thẻ flashcard. Vui lòng thử lại.');
    }
  };

  const handleImportCards = async (file: File) => {
    const result = await adminLearningService.importFlashcards(file);
    alert(`Import thành công\nSố bộ đã tạo: ${result.data?.setsCreated || 0}\nSố flashcard đã tạo: ${result.data?.flashcardsCreated || 0}`);
    await Promise.all([loadFlashcardSets(), loadIndividualCards()]);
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
        onOpenCreateSetModal={handleOpenQuickCreateModal}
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
                onClick={handleOpenCreateSetModal}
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
                  onDelete={setDeletingSet}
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
            sortBy={cardSortBy}
            onSortChange={setCardSortBy}
            onRefresh={handleRefreshCards}
            onAddNewCard={() => {
              setEditingSingleCard({
                term: '',
                frontQuestion: '',
                definition: '',
                backAnswer: '',
                tech: 'Java',
                technology: 'Java',
              });
              setIsSingleCardModalOpen(true);
            }}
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
                  onDelete={setDeletingCardId}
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
      <FlashcardQuickCreateModal
        isOpen={isQuickCreateModalOpen}
        onClose={() => setIsQuickCreateModalOpen(false)}
        onCreate={handleQuickCreateSet}
      />

      <FlashcardCreateSetModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSubmit={handleCreateSetSubmit}
        title={setTitle}
        onTitleChange={setSetTitle}
        topic={setTopic}
        onTopicChange={setSetTopic}
        targetPosition={setTargetPosition}
        onTargetPositionChange={setSetTargetPosition}
        cards={cardsInNewSet}
        onCardsChange={setCardsInNewSet}
        onOpenImport={() => setIsImportModalOpen(true)}
        formError={formError}
        isSubmitting={isSubmittingSet}
      />

      <FlashcardSingleCardModal
        isOpen={isSingleCardModalOpen}
        onClose={() => setIsSingleCardModalOpen(false)}
        onSubmit={handleSaveSingleCard}
        card={editingSingleCard}
        onCardChange={setEditingSingleCard}
      />

      <FlashcardDeleteModal
        isOpen={!!deletingSet}
        title="Xác nhận xóa bộ flashcard"
        message={`Bạn có chắc chắn muốn xóa bộ thẻ "${deletingSet?.title}"? Tất cả các thẻ thuộc bộ này sẽ bị xóa khỏi hệ thống.`}
        onClose={() => setDeletingSet(null)}
        onConfirm={handleConfirmDeleteSet}
      />

      <FlashcardDeleteModal
        isOpen={!!deletingCardId}
        title="Xác nhận xóa thẻ flashcard"
        message="Bạn có chắc chắn muốn xóa thẻ flashcard này? Thao tác này không thể hoàn tác."
        onClose={() => setDeletingCardId(null)}
        onConfirm={handleConfirmDeleteCard}
      />

      <FlashcardImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportCards}
      />
    </div>
  );
};
