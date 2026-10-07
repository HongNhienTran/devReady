import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Pencil, Eye, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { adminLearningService } from '@/services/adminLearningService';
import { FlashcardSetItem, FlashcardCardItem, FlashcardItem } from '@/types';
import { FlashcardImportModal } from '@/components/flashcards/FlashcardImportModal';
import { FlashcardSetDetailSidebar } from '@/components/flashcards/detail/FlashcardSetDetailSidebar';
import { FlashcardSetDetailHeader } from '@/components/flashcards/detail/FlashcardSetDetailHeader';
import { FlashcardSetEditorTab } from '@/components/flashcards/detail/FlashcardSetEditorTab';
import { FlashcardSetPreviewTab } from '@/components/flashcards/detail/FlashcardSetPreviewTab';
import { FlashcardSetSettingsTab } from '@/components/flashcards/detail/FlashcardSetSettingsTab';
import { FlashcardPoolPickerModal } from '@/components/flashcards/detail/FlashcardPoolPickerModal';
import { FlashcardQuickCreateModal } from '@/components/flashcards/detail/FlashcardQuickCreateModal';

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
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [allSets, setAllSets] = useState<FlashcardSetItem[]>([]);
  const [isLoadingAllSets, setIsLoadingAllSets] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState('');

  // Current Set State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(Boolean(draftState?.showSaveSuccess));
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!saveSuccess) return;

    const timeoutId = window.setTimeout(() => setSaveSuccess(false), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [saveSuccess]);

  // Set Info
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('Java');
  const [savedTitle, setSavedTitle] = useState('');
  const [savedTopic, setSavedTopic] = useState('Java');
  const [targetPosition, setSetTargetPosition] = useState('BACKEND_DEVELOPER');
  const [cards, setCards] = useState<FlashcardCardItem[]>([]);

  // Active View Tab: 'EDITOR' | 'PREVIEW' | 'SETTINGS'
  const [activeTab, setActiveTab] = useState<'EDITOR' | 'PREVIEW' | 'SETTINGS'>('EDITOR');

  // Modals
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [poolCards, setPoolCards] = useState<FlashcardItem[]>([]);
  const [isLoadingPool, setIsLoadingPool] = useState(false);
  const [isQuickCreateModalOpen, setIsQuickCreateModalOpen] = useState(false);

  // ==========================================
  // LOAD ALL SETS (FOR SIDEBAR / SWITCHER)
  // ==========================================
  const loadAllSets = async () => {
    setIsLoadingAllSets(true);
    try {
      const res = await adminLearningService.getFlashcardSets({
        page: 0,
        size: 100,
      });
      if (res.data) {
        setAllSets(res.data.content || res.data.items || []);
      }
    } catch (e) {
      console.error('Failed to load sets for sidebar:', e);
    } finally {
      setIsLoadingAllSets(false);
    }
  };

  useEffect(() => {
    loadAllSets();
  }, [id]);

  // ==========================================
  // LOAD CURRENT SET DETAIL
  // ==========================================
  const loadSetDetail = async () => {
    if (isCreatingNewSet) {
      const initialTitle = draftState?.title || '';
      const initialTopic = draftState?.topic || 'Java';
      setTitle(initialTitle);
      setTopic(initialTopic);
      setSavedTitle(initialTitle);
      setSavedTopic(initialTopic);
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
      setErrorMessage('Không xác định được bộ flashcard cần tải.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await adminLearningService.getFlashcardSetDetail(id);
      if (res.data) {
        const loadedTitle = res.data.title || '';
        const loadedTopic = res.data.topic || 'Java';
        setTitle(loadedTitle);
        setTopic(loadedTopic);
        setSavedTitle(loadedTitle);
        setSavedTopic(loadedTopic);
        setSetTargetPosition(res.data.targetPosition || 'BACKEND_DEVELOPER');
        const list = res.data.cards || res.data.flashcards || [];
        setCards(list);
      }
    } catch (err: any) {
      console.error('Failed to load flashcard set detail:', err);
      setErrorMessage(err.message || 'Không thể tải thông tin bộ flashcard.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSetDetail();
  }, [id, isCreatingNewSet, draftState?.title, draftState?.topic, draftState?.targetPosition]);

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
      alert('Một bộ flashcard bắt buộc phải có tối thiểu 5 thẻ. Bạn không thể xóa thêm thẻ.');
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

  const handleImportCards = async (file: File, summary?: { removedDuplicatesCount?: number }) => {
    const result = await adminLearningService.importFlashcards(file);
    const dupNotice = summary?.removedDuplicatesCount
      ? `\nĐã tự động loại bỏ: ${summary.removedDuplicatesCount} dòng trùng lặp.`
      : '';
    alert(`Import thành công!\nSố bộ đã tạo: ${result.data?.setsCreated || 0}\nSố flashcard đã tạo: ${result.data?.flashcardsCreated || 0}${dupNotice}`);
    await Promise.all([loadAllSets(), loadSetDetail()]);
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

  const confirmLeaveNewSet = (continueEditing: () => void, leave: () => void) => {
    if (!hasNewSetInput) {
      leave();
      return;
    }

    const shouldContinue = window.confirm('Bạn có muốn tiếp tục tạo bộ flashcard không?');
    if (shouldContinue) {
      continueEditing();
    } else {
      leave();
    }
  };

  const handleSelectSet = (setId: string) => {
    confirmLeaveNewSet(
      () => undefined,
      () => navigate(`/flashcards/sets/${setId}`)
    );
  };

  const handleNavigateBack = () => {
    confirmLeaveNewSet(
      () => undefined,
      () => navigate('/flashcards')
    );
  };

  // ==========================================
  // SAVE CHANGES
  // ==========================================
  const handleSave = async () => {
    if (!id && !isCreatingNewSet) return;
    const existingSetId = id as string;
    if (!title.trim()) {
      alert('Vui lòng nhập tiêu đề cho bộ flashcard.');
      setActiveTab('SETTINGS');
      return;
    }

    const completedCardCount = cards.filter(
      (card) => card.term.trim() && card.definition.trim()
    ).length;
    if (completedCardCount < 5) {
      alert(`Bạn cần nhập đủ tối thiểu 5 thẻ flashcard. Hiện tại mới có ${completedCardCount} thẻ hoàn chỉnh.`);
      setActiveTab('EDITOR');
      return;
    }

    const hasEmpty = cards.some((c) => !c.term.trim() || !c.definition.trim());
    if (hasEmpty) {
      alert('Có thẻ bị bỏ trống thuật ngữ hoặc định nghĩa. Vui lòng kiểm tra lại trước khi lưu.');
      setActiveTab('EDITOR');
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);
    setSaveSuccess(false);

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

      setSavedTitle(payload.title);
      setSavedTopic(payload.topic);
      setSaveSuccess(true);

      if (isCreatingNewSet && response.data?.id) {
        navigate('/flashcards', { replace: true });
      } else {
        await loadAllSets();
      }
    } catch (err: any) {
      console.error('Failed to update flashcard set:', err);
      setErrorMessage(err.message || 'Lưu bộ flashcard thất bại.');
    } finally {
      setIsSaving(false);
    }
  };

  // Quick Create New Set
  const handleQuickCreateSet = async (
    payload?: { title?: string; topic?: string; targetPosition?: string }
  ) => {
    const defaultTitle = payload?.title?.trim() || `Bộ thẻ mới ${new Date().toLocaleDateString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    })}`;
    navigate('/flashcards/sets/new', {
      state: {
        title: defaultTitle,
        topic: payload?.topic || 'Java',
        targetPosition: payload?.targetPosition || 'BACKEND_DEVELOPER',
      },
    });
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] -m-4 sm:-m-5 lg:-m-6 overflow-hidden bg-slate-50/50">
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
        onOpenQuickCreate={() => setIsQuickCreateModalOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex flex-1 flex-col overflow-hidden bg-slate-50/50">
        {/* Header with Switcher, Breadcrumb & Action buttons */}
        <FlashcardSetDetailHeader
          isSidebarOpen={isSidebarOpen}
          onOpenSidebar={() => setIsSidebarOpen(true)}
          onNavigateBack={handleNavigateBack}
          title={savedTitle}
          topic={savedTopic}
          cardCount={cards.length}
          allSets={allSets}
          currentSetId={id}
          onSelectSet={handleSelectSet}
          onOpenImport={() => setIsImportModalOpen(true)}
          onOpenPicker={handleOpenPicker}
          onAddCard={handleAddBlankCard}
          onSave={handleSave}
          isSaving={isSaving}
        />

        {/* Notifications */}
        {saveSuccess && (
          <div className="mx-4 mt-2 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>Đã lưu thành công các thay đổi cho bộ thẻ flashcard!</span>
          </div>
        )}

        {errorMessage && (
          <div className="mx-4 mt-2 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Tab Navigation */}
        <div className=" bg-white px-4 flex items-center justify-between">
          <div className="inline-flex  bg-white">
            {/* Tab Chỉnh sửa thẻ */}
            <button
              onClick={() => setActiveTab('EDITOR')}
              className={`flex items-center gap-2 px-6 py-2.5 text-xs font-medium transition-all  ${
                activeTab === 'EDITOR'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-500 border-b-2 border-transparent hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Pencil className="h-4 w-4" />
              <span>Chỉnh sửa thẻ</span>
            </button>

            {/* Tab Xem trước */}
            <button
              onClick={() => setActiveTab('PREVIEW')}
              className={`flex items-center gap-2 px-6 py-2.5 text-xs font-medium transition-all ${
                activeTab === 'PREVIEW'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-500 border-b-2 border-transparent hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Eye className="h-4 w-4" />
              <span >Xem trước</span>
            </button>

            {/* Tab Thông tin thẻ */}
            <button
              onClick={() => setActiveTab('SETTINGS')}
              className={`flex items-center gap-2 px-6 py-2.5 text-xs font-medium transition-all  ${
                activeTab === 'SETTINGS'
                  ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600'
                  : 'text-slate-500 border-b-2 border-transparent hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Info className="h-4 w-4" />
              <span>Thông tin thẻ</span>
            </button>
          </div>

          <div className="text-[11px] text-slate-400">
            {cards.length < 5 && (
              <span className="text-amber-600 font-semibold">
                ⚠️ Bắt buộc tối thiểu 5 thẻ
              </span>
            )}
          </div>
        </div>

        {/* Main Tab Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex h-50 flex-col items-center justify-center gap-2">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              <p className="text-xs text-slate-500">Đang tải thẻ flashcard...</p>
            </div>
          ) : activeTab === 'EDITOR' ? (
            <FlashcardSetEditorTab
              cards={cards}
              onAddBlankCard={handleAddBlankCard}
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
              onMoveUp={handleMoveUp}
              onMoveDown={handleMoveDown}
            />
          ) : activeTab === 'PREVIEW' ? (
            <FlashcardSetPreviewTab cards={cards} topic={topic} />
          ) : (
            <FlashcardSetSettingsTab
              title={title}
              setTitle={setTitle}
              topic={topic}
              setTopic={setTopic}
              targetPosition={targetPosition}
              setTargetPosition={setSetTargetPosition}
              onSave={handleSave}
              isSaving={isSaving}
            />
          )}
        </div>
      </main>

      {/* Modals */}
      <FlashcardImportModal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        onImport={handleImportCards}
        targetSetName={title}
      />

      <FlashcardPoolPickerModal
        isOpen={isPickerOpen}
        onClose={() => setIsPickerOpen(false)}
        title={title}
        poolCards={poolCards}
        isLoadingPool={isLoadingPool}
        onConfirm={handleConfirmAddFromPool}
      />

      <FlashcardQuickCreateModal
        isOpen={isQuickCreateModalOpen}
        onClose={() => setIsQuickCreateModalOpen(false)}
        onCreate={handleQuickCreateSet}
      />
    </div>
  );
};
