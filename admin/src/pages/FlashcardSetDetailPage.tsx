import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Pencil, Eye } from 'lucide-react';
import { adminLearningService } from '@/services/adminLearningService';
import { FlashcardSetItem, FlashcardCardItem, FlashcardItem } from '@/types';
import { FlashcardSetCardsImportModal } from '@/components/flashcards/detail/FlashcardSetCardsImportModal';
import { FlashcardSetDetailSidebar } from '@/components/flashcards/detail/FlashcardSetDetailSidebar';
import { FlashcardSetDetailHeader } from '@/components/flashcards/detail/FlashcardSetDetailHeader';
import { FlashcardSetEditorTab } from '@/components/flashcards/detail/FlashcardSetEditorTab';
import { FlashcardSetPreviewTab } from '@/components/flashcards/detail/FlashcardSetPreviewTab';
import { FlashcardPoolPickerModal } from '@/components/flashcards/detail/FlashcardPoolPickerModal';
import {
  FlashcardFeedbackModal,
  FlashcardFeedbackType,
} from '@/components/flashcards/FlashcardFeedbackModal';

export const FlashcardSetDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const isCreatingNewSet = id === 'new' || location.pathname.endsWith('/flashcards/sets/new');
  const draftState = location.state as {
    title?: string;
    topic?: string;
    targetPosition?: string;
    showSaveSuccess?: boolean;
  } | null;

  // Sidebar Sets Navigation
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [allSets, setAllSets] = useState<FlashcardSetItem[]>([]);
  const [isLoadingAllSets, setIsLoadingAllSets] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');

  // Current Set State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);



  // 1 Modal duy nhất dùng chung cho mọi xác nhận & thông báo giữa màn hình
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

  useEffect(() => {
    if (draftState?.showSaveSuccess) {
      setFeedbackModal({
        type: 'success',
        title: 'Tạo bộ thẻ thành công',
        message: 'Bộ thẻ flashcard mới đã được lưu thành công vào hệ thống.',
        confirmText: 'Đóng',
        onConfirm: () => setFeedbackModal(null),
      });
      window.history.replaceState({}, document.title);
    }
  }, [draftState?.showSaveSuccess]);

  // Set Info
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('Java');
  const [savedTitle, setSavedTitle] = useState('');
  const [targetPosition, setSetTargetPosition] = useState('BACKEND_DEVELOPER');
  const [cards, setCards] = useState<FlashcardCardItem[]>([]);

  // Filter options for Topic & Position
  const [topicOptions, setTopicOptions] = useState<string[]>([
    'Java',
    'Spring Boot',
    'React',
    'TypeScript',
    'Node.js',
    'DevOps & Docker',
    'Database & SQL',
    'System Design',
    'OTHER',
  ]);
  const [positionOptions, setPositionOptions] = useState<string[]>([
    'BACKEND_DEVELOPER',
    'FRONTEND_DEVELOPER',
    'FULLSTACK_DEVELOPER',
    'DEVOPS_ENGINEER',
    'MOBILE_DEVELOPER',
  ]);

  // Active View Tab: 'EDITOR' | 'PREVIEW'
  const [activeTab, setActiveTab] = useState<'EDITOR' | 'PREVIEW'>('EDITOR');

  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [poolCards, setPoolCards] = useState<FlashcardItem[]>([]);
  const [isLoadingPool, setIsLoadingPool] = useState(false);

  // Load filter options (topics & positions)
  useEffect(() => {
    const loadFilterOptions = async () => {
      try {
        const response = await adminLearningService.getFlashcardFilterOptions();
        if (response.data?.technologies && response.data.technologies.length > 0) {
          const techs = [...response.data.technologies];
          if (!techs.includes('OTHER')) techs.push('OTHER');
          setTopicOptions(techs);
        }
        if (response.data?.positions && response.data.positions.length > 0) {
          const positions = [...response.data.positions];
          if (!positions.includes('OTHER')) positions.push('OTHER');
          setPositionOptions(positions);
        }
      } catch (error) {
        console.error('Failed to load flashcard filter options:', error);
      }
    };
    loadFilterOptions();
  }, []);

  // ==========================================
  // LOAD ALL SETS (FOR SIDEBAR / SWITCHER)
  // ==========================================
  const loadAllSets = useCallback(async () => {
    setIsLoadingAllSets(true);
    try {
      const res = await adminLearningService.getFlashcardSets({
        page: 0,
        size: 500,
      });
      if (res.data) {
        setAllSets(res.data.content || res.data.items || []);
      }
    } catch (e) {
      console.error('Failed to load sets for sidebar:', e);
    } finally {
      setIsLoadingAllSets(false);
    }
  }, []);

  useEffect(() => {
    loadAllSets();
  }, [loadAllSets, id]);

  // ==========================================
  // LOAD CURRENT SET DETAIL
  // ==========================================
  const loadSetDetail = useCallback(async () => {
    if (isCreatingNewSet) {
      const initialTitle = draftState?.title || '';
      const initialTopic = draftState?.topic || 'Java';
      setTitle(initialTitle);
      setTopic(initialTopic);
      setSavedTitle(initialTitle);
      setSetTargetPosition(draftState?.targetPosition || 'BACKEND_DEVELOPER');
      setCards([
        { term: '', definition: '', sortOrder: 1 },
        { term: '', definition: '', sortOrder: 2 },
        { term: '', definition: '', sortOrder: 3 },
        { term: '', definition: '', sortOrder: 4 },
        { term: '', definition: '', sortOrder: 5 },
      ]);
      setIsLoading(false);
      return;
    }

    if (!id) {
      setIsLoading(false);
      setFeedbackModal({
        type: 'danger',
        title: 'Không tìm thấy bộ thẻ',
        message: 'Không xác định được bộ flashcard cần tải.',
        confirmText: 'Quay lại',
        onConfirm: () => {
          setFeedbackModal(null);
          navigate('/flashcards');
        },
      });
      return;
    }

    setIsLoading(true);
    try {
      const res = await adminLearningService.getFlashcardSetDetail(id);
      if (res.data) {
        const loadedTitle = res.data.title || '';
        const loadedTopic = res.data.topic || 'Java';
        setTitle(loadedTitle);
        setTopic(loadedTopic);
        setSavedTitle(loadedTitle);
        setSetTargetPosition(res.data.targetPosition || 'BACKEND_DEVELOPER');
        const list = res.data.cards || res.data.flashcards || [];
        setCards(list);
      }
    } catch (err: any) {
      console.error('Failed to load flashcard set detail:', err);
      setFeedbackModal({
        type: 'danger',
        title: 'Tải bộ thẻ thất bại',
        message: err.message || 'Không thể tải thông tin bộ flashcard. Vui lòng thử lại sau.',
        confirmText: 'Quay lại',
        onConfirm: () => {
          setFeedbackModal(null);
          navigate('/flashcards');
        },
      });
    } finally {
      setIsLoading(false);
    }
  }, [id, isCreatingNewSet, draftState?.title, draftState?.topic, draftState?.targetPosition]);

  useEffect(() => {
    loadSetDetail();
  }, [loadSetDetail]);

  // ==========================================
  // CARD EDITING ACTIONS
  // ==========================================
  const handleAddBlankCard = () => {
    const newCard: FlashcardCardItem = {
      term: '',
      definition: '',
      sortOrder: cards.length + 1,
    };
    setCards([...cards, newCard]);
  };

  const handleUpdateCard = (index: number, field: 'term' | 'definition', value: string) => {
    const next = [...cards];
    next[index] = { ...next[index], [field]: value };
    setCards(next);
  };

  const handleDeleteCard = (index: number) => {
    if (cards.length <= 5) {
      setFeedbackModal({
        type: 'warning',
        title: 'Không thể xóa thẻ',
        message:
          'Một bộ flashcard bắt buộc phải có tối thiểu 5 thẻ để đảm bảo chất lượng học tập. Bạn không thể xóa thêm thẻ.',
        confirmText: 'Đã hiểu',
      });
      return;
    }
    const next = cards.filter((_, i) => i !== index);
    setCards(next);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const next = [...cards];
    const temp = next[index];
    next[index] = next[index - 1];
    next[index - 1] = temp;
    setCards(next);
  };

  const handleMoveDown = (index: number) => {
    if (index === cards.length - 1) return;
    const next = [...cards];
    const temp = next[index];
    next[index] = next[index + 1];
    next[index + 1] = temp;
    setCards(next);
  };

  const handleAddCardsFromImport = (importedCards: { term: string; definition: string }[]) => {
    const newCards: FlashcardCardItem[] = importedCards.map((c, idx) => ({
      term: c.term.trim(),
      definition: c.definition.trim(),
      sortOrder: cards.length + idx + 1,
    }));
    setCards((prev) => [...prev, ...newCards]);
    setFeedbackModal({
      type: 'success',
      title: 'Đã thêm thẻ từ file',
      message: `Đã thêm thành công ${newCards.length} thẻ vào bộ hiện tại. Hãy kiểm tra lại danh sách và nhấn "Lưu thay đổi" (hoặc "Tạo bộ thẻ") để lưu trữ vào hệ thống.`,
      confirmText: 'Kiểm tra thẻ đã thêm',
    });
  };

  // ==========================================
  // POOL PICKER
  // ==========================================
  const handleOpenPicker = async () => {
    setIsPickerOpen(true);
    setIsLoadingPool(true);
    try {
      const res = await adminLearningService.getFlashcards({
        page: 0,
        size: 200,
      });
      if (res.data) {
        setPoolCards(res.data.content || res.data.items || []);
      }
    } catch (e) {
      console.error('Failed to load card pool:', e);
    } finally {
      setIsLoadingPool(false);
    }
  };

  const handleConfirmAddFromPool = (selectedIds: string[]) => {
    const selected = poolCards.filter((c) => selectedIds.includes(c.id));
    const newCards: FlashcardCardItem[] = selected.map((c, idx) => ({
      id: c.id,
      term: c.term || c.frontQuestion || '',
      definition: c.definition || c.backAnswer || '',
      sortOrder: cards.length + idx + 1,
    }));
    setCards([...cards, ...newCards]);
  };

  const hasNewSetInput = isCreatingNewSet && (
    Boolean(title.trim()) ||
    cards.some((card) => card.term.trim() || card.definition.trim())
  );

  const confirmLeaveNewSet = (leave: () => void) => {
    if (!hasNewSetInput) {
      leave();
      return;
    }
    setFeedbackModal({
      type: 'confirm',
      title: 'Bạn có muốn tiếp tục tạo bộ flashcard không?',
      message:
        'Nội dung bộ thẻ flashcard mới của bạn chưa được lưu vào hệ thống. Nếu rời đi bây giờ, các thẻ vừa soạn thảo sẽ bị hủy bỏ.',
      confirmText: 'Tiếp tục tạo bộ thẻ',
      confirmVariant: 'primary',
      onConfirm: () => setFeedbackModal(null),
      cancelText: 'Rời đi (không lưu)',
      cancelVariant: 'outline',
      onCancel: () => {
        setFeedbackModal(null);
        leave();
      },
    });
  };

  const handleSelectSet = (setId: string) => {
    confirmLeaveNewSet(() => navigate(`/flashcards/sets/${setId}`));
  };

  const handleNavigateBack = () => {
    confirmLeaveNewSet(() => navigate('/flashcards'));
  };

  const handleNavigateToCreateNew = () => {
    confirmLeaveNewSet(() => navigate('/flashcards/sets/new'));
  };

  // Kiểm tra trùng lặp tên bộ thẻ với hệ thống
  const titleError = useMemo(() => {
    const cleanTitle = title.trim().toLowerCase();
    if (!cleanTitle) return null;

    const duplicateSet = allSets.find((s) => {
      if (id && String(s.id) === String(id)) return false;
      return s.title?.trim().toLowerCase() === cleanTitle;
    });

    if (duplicateSet) {
      return `Tên bộ thẻ đã tồn tại trong hệ thống. Vui lòng đặt tên khác.`;
    }
    return null;
  }, [title, allSets, id]);

  // Kiểm tra trùng lặp thuật ngữ giữa các thẻ trong bộ
  const duplicateCardIndices = useMemo(() => {
    const termMap = new Map<string, number[]>();
    cards.forEach((card, idx) => {
      const cleanTerm = card.term.trim().toLowerCase();
      if (!cleanTerm) return;
      const list = termMap.get(cleanTerm) || [];
      list.push(idx);
      termMap.set(cleanTerm, list);
    });

    const duplicates = new Set<number>();
    termMap.forEach((indices) => {
      if (indices.length > 1) {
        indices.forEach((idx) => duplicates.add(idx));
      }
    });
    return duplicates;
  }, [cards]);

  // ==========================================
  // SAVE CHANGES
  // ==========================================
  const handleSave = async () => {
    if (!id && !isCreatingNewSet) return;
    const existingSetId = id as string;
    if (!title.trim()) {
      setFeedbackModal({
        type: 'warning',
        title: 'Thiếu tiêu đề bộ thẻ',
        message: 'Vui lòng nhập tiêu đề cho bộ flashcard trước khi lưu.',
        confirmText: 'Tiếp tục chỉnh sửa',
      });
      return;
    }

    if (titleError) {
      setFeedbackModal({
        type: 'warning',
        title: 'Tên bộ thẻ đã tồn tại',
        message: `Tên bộ thẻ "${title.trim()}" đã tồn tại trong hệ thống với cùng chủ đề "${topic}" và vị trí "${targetPosition}". Vui lòng đổi tên khác để tránh trùng lặp.`,
        confirmText: 'Đổi tên bộ thẻ',
      });
      return;
    }

    const completedCardCount = cards.filter(
      (card) => card.term.trim() && card.definition.trim()
    ).length;
    if (completedCardCount < 5) {
      setFeedbackModal({
        type: 'warning',
        title: 'Chưa đủ số lượng thẻ tối thiểu',
        message: `Bạn cần nhập đủ tối thiểu 5 thẻ flashcard hoàn chỉnh (có cả thuật ngữ và giải thích). Hiện tại mới có ${completedCardCount} thẻ hoàn chỉnh.`,
        confirmText: 'Bổ sung thêm thẻ',
      });
      return;
    }

    const hasEmpty = cards.some((c) => !c.term.trim() || !c.definition.trim());
    if (hasEmpty) {
      setFeedbackModal({
        type: 'warning',
        title: 'Thông tin thẻ chưa đầy đủ',
        message:
          'Có thẻ đang bị bỏ trống thuật ngữ hoặc định nghĩa. Vui lòng kiểm tra lại trước khi lưu.',
        confirmText: 'Kiểm tra lại',
      });
      return;
    }

    if (duplicateCardIndices.size > 0) {
      setFeedbackModal({
        type: 'warning',
        title: 'Trùng lặp thuật ngữ thẻ',
        message:
          'Trong bộ flashcard có các thẻ đang bị trùng lặp thuật ngữ với nhau. Mỗi thẻ phải có một thuật ngữ riêng biệt, vui lòng kiểm tra lại.',
        confirmText: 'Kiểm tra lại',
      });
      return;
    }

    setIsSaving(true);

    try {
      const payload = {
        title: title.trim(),
        topic,
        targetPosition,
        cards: cards.map((c, idx) => ({
          id: c.id,
          term: c.term.trim(),
          definition: c.definition.trim(),
          sortOrder: idx + 1,
        })),
      };

      const response = isCreatingNewSet
        ? await adminLearningService.createFlashcardSet(payload)
        : await adminLearningService.updateFlashcardSet(existingSetId, payload);

      const createdId = response.data?.id;
      setSavedTitle(payload.title);
      await loadAllSets();

      if (isCreatingNewSet && createdId) {
        setFeedbackModal({
          type: 'success',
          title: 'Tạo bộ thẻ thành công',
          message: `Bộ flashcard "${payload.title}" (${payload.cards.length} thẻ) đã được tạo và lưu thành công vào hệ thống.`,
          confirmText: 'Đóng',
          onConfirm: () => {
            setFeedbackModal(null);
            navigate(`/flashcards/sets/${createdId}`, { replace: true });
          },
          onCancel: () => {
            setFeedbackModal(null);
            navigate(`/flashcards/sets/${createdId}`, { replace: true });
          },
        });
      } else {
        setFeedbackModal({
          type: 'success',
          title: 'Lưu bộ thẻ thành công',
          message: `Bộ flashcard "${payload.title}" (${payload.cards.length} thẻ) đã được lưu thành công vào hệ thống.`,
          confirmText: 'Đóng',
          onConfirm: () => setFeedbackModal(null),
        });
      }
    } catch (err: any) {
      console.error('Failed to update flashcard set:', err);
      setFeedbackModal({
        type: 'danger',
        title: 'Lưu bộ thẻ thất bại',
        message: err.message || 'Không thể lưu bộ flashcard vào hệ thống. Vui lòng kiểm tra lại kết nối và thử lại.',
        confirmText: 'Đóng',
        onConfirm: () => setFeedbackModal(null),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative flex h-screen -m-4 sm:-m-5 lg:-m-6 overflow-hidden bg-slate-50/50">
      {/* Sidebar: Set Switcher */}
      <FlashcardSetDetailSidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        allSets={allSets}
        isLoading={isLoadingAllSets}
        searchQuery={sidebarSearch}
        onSearchChange={setSidebarSearch}
        currentSetId={id}
        onSelectSet={handleSelectSet}
        onOpenQuickCreate={handleNavigateToCreateNew}
      />

      {/* Main Content Area */}
      <main className="flex flex-1 flex-col overflow-hidden bg-slate-50/50">
        {/* Header with Switcher, Breadcrumb & Action buttons */}
        <FlashcardSetDetailHeader
          isSidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onNavigateBack={handleNavigateBack}
          title={isCreatingNewSet ? (title.trim() || 'Tạo bộ Flashcard mới') : savedTitle}
          topic={topic}
          cardCount={cards.length}
          allSets={allSets}
          currentSetId={id}
          onSelectSet={handleSelectSet}
          onOpenImport={() => setIsImportModalOpen(true)}
          onOpenPicker={handleOpenPicker}
          onAddCard={handleAddBlankCard}
          onSave={handleSave}
          isSaving={isSaving}
          isCreatingNewSet={isCreatingNewSet}
        />

        {/* Tab Navigation */}
        <div className="bg-white px-4 flex items-center justify-between border-b border-slate-200">
          <div className="inline-flex bg-white">
            {/* Tab Soạn thảo */}
            <button
              onClick={() => setActiveTab('EDITOR')}
              className={`flex items-center gap-2 px-6 py-2.5 text-xs font-medium transition-all cursor-pointer ${activeTab === 'EDITOR'
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600 font-bold'
                : 'text-slate-500 border-b-2 border-transparent hover:text-slate-800 hover:bg-slate-50'
                }`}
            >
              <Pencil className="h-4 w-4" />
              <span>Soạn thảo</span>
            </button>

            {/* Tab Xem trước */}
            <button
              onClick={() => setActiveTab('PREVIEW')}
              className={`flex items-center gap-2 px-6 py-2.5 text-xs font-medium transition-all cursor-pointer ${activeTab === 'PREVIEW'
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600 font-bold'
                : 'text-slate-500 border-b-2 border-transparent hover:text-slate-800 hover:bg-slate-50'
                }`}
            >
              <Eye className="h-4 w-4" />
              <span>Xem trước</span>
            </button>
          </div>
        </div>

        {/* Main Tab Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5">
          {isLoading ? (
            <div className="flex h-50 flex-col items-center justify-center gap-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              <p className="text-xs text-slate-500">Đang tải thẻ flashcard...</p>
            </div>
          ) : activeTab === 'EDITOR' ? (
            <FlashcardSetEditorTab
              title={title}
              onTitleChange={setTitle}
              titleError={titleError}
              topic={topic}
              onTopicChange={setTopic}
              targetPosition={targetPosition}
              onTargetPositionChange={setSetTargetPosition}
              topicOptions={topicOptions}
              positionOptions={positionOptions}
              cards={cards}
              duplicateCardIndices={duplicateCardIndices}
              onAddBlankCard={handleAddBlankCard}
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
            />
          ) : (
            <FlashcardSetPreviewTab cards={cards} topic={topic} />
          )}
        </div>
      </main>

      {/* Modals */}
      <FlashcardSetCardsImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        targetSetName={isCreatingNewSet ? (title.trim() || 'Bộ thẻ mới') : savedTitle}
        onAddCards={handleAddCardsFromImport}
      />

      <FlashcardPoolPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        title={title}
        poolCards={poolCards}
        isLoadingPool={isLoadingPool}
        onConfirm={handleConfirmAddFromPool}
      />

      {/* 1 Modal duy nhất tái sử dụng cho toàn bộ thông báo, cảnh báo & xác nhận */}
      <FlashcardFeedbackModal
        isOpen={Boolean(feedbackModal)}
        onClose={() => {
          if (feedbackModal?.onCancel) {
            feedbackModal.onCancel();
          } else if (feedbackModal?.onConfirm) {
            feedbackModal.onConfirm();
          } else {
            setFeedbackModal(null);
          }
        }}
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
