import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
  Pencil,
  Eye,
  Save,
  BookOpen,
  RotateCw,
  AlertCircle,
} from 'lucide-react';
import { adminLearningService } from '@/services/adminLearningService';
import { FLASHCARD_POSITION_OPTIONS, formatPositionToVietnamese } from '@/utils/positionUtils';
import { FlashcardRichFieldEditor } from '@/components/flashcards/detail/FlashcardRichCardItem';
import { InlineCodeText } from '@/components/flashcards/InlineCodeText';
import {
  FlashcardFeedbackModal,
  FlashcardFeedbackType,
} from '@/components/flashcards/FlashcardFeedbackModal';

export const FlashcardCardDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const isNew = !id || id === 'new' || location.pathname.endsWith('/flashcards/cards/new');

  // Active Tab: 'EDITOR' | 'PREVIEW'
  const [activeTab, setActiveTab] = useState<'EDITOR' | 'PREVIEW'>('EDITOR');

  // Form State
  const [term, setTerm] = useState('');
  const [definition, setDefinition] = useState('');
  const [topic, setTopic] = useState('Java');
  const [targetPosition, setTargetPosition] = useState('BACKEND_DEVELOPER');

  // UI State
  const [isLoading, setIsLoading] = useState(!isNew);
  const [isSaving, setIsSaving] = useState(false);
  const [isCardFlipped, setIsCardFlipped] = useState(false);
  const [termError, setTermError] = useState<string | null>(null);
  const [defError, setDefError] = useState<string | null>(null);

  // Initial loaded data snapshot for unsaved changes detection
  const initialDataRef = useRef({ term: '', definition: '', topic: 'Java', targetPosition: 'BACKEND_DEVELOPER' });

  // Refs for auto-scroll on validation error
  const termSectionRef = useRef<HTMLDivElement>(null);
  const defSectionRef = useRef<HTMLDivElement>(null);

  // Feedback Modal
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

  // Load existing card detail if editing
  useEffect(() => {
    if (isNew) {
      setIsLoading(false);
      return;
    }

    const loadCard = async () => {
      setIsLoading(true);
      try {
        const res = await adminLearningService.getFlashcard(id!);
        if (res.data) {
          const cardData = res.data;
          const loadedTerm = cardData.term || cardData.frontQuestion || '';
          const loadedDef = cardData.definition || cardData.backAnswer || '';
          const loadedTopic = cardData.technology || cardData.tech || 'Java';
          const loadedPos = cardData.targetPosition || 'BACKEND_DEVELOPER';

          setTerm(loadedTerm);
          setDefinition(loadedDef);
          setTopic(loadedTopic);
          setTargetPosition(loadedPos);

          initialDataRef.current = {
            term: loadedTerm,
            definition: loadedDef,
            topic: loadedTopic,
            targetPosition: loadedPos,
          };
        }
      } catch (err: any) {
        console.error('Failed to load flashcard:', err);
        setFeedbackModal({
          type: 'danger',
          title: 'Không thể tải thẻ flashcard',
          message: err.message || 'Thẻ flashcard không tồn tại hoặc đã bị xóa khỏi hệ thống.',
          confirmText: 'Quay lại danh sách',
          onConfirm: () => {
            setFeedbackModal(null);
            navigate('/flashcards?tab=cards', { state: { tab: 'CARDS' } });
          },
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadCard();
  }, [id, isNew, navigate]);

  const hasUnsavedChanges = () => {
    if (isNew) {
      return Boolean(term.trim() || definition.trim());
    }
    return (
      term !== initialDataRef.current.term ||
      definition !== initialDataRef.current.definition ||
      topic !== initialDataRef.current.topic ||
      targetPosition !== initialDataRef.current.targetPosition
    );
  };

  const handleNavigateBack = () => {
    if (hasUnsavedChanges()) {
      setFeedbackModal({
        type: 'confirm',
        title: 'Chưa lưu thay đổi',
        message: 'Bạn có các thay đổi chưa được lưu. Nếu rời đi bây giờ, nội dung vừa chỉnh sửa sẽ bị hủy.',
        confirmText: 'Tiếp tục chỉnh sửa',
        confirmVariant: 'primary',
        cancelText: 'Rời đi (không lưu)',
        cancelVariant: 'outline',
        onConfirm: () => setFeedbackModal(null),
        onCancel: () => {
          setFeedbackModal(null);
          navigate('/flashcards?tab=cards', { state: { tab: 'CARDS' } });
        },
      });
      return;
    }
    navigate('/flashcards?tab=cards', { state: { tab: 'CARDS' } });
  };

  const handleSave = async () => {
    setTermError(null);
    setDefError(null);

    let hasError = false;

    if (!term.trim()) {
      setTermError('Thuật ngữ (mặt trước) không được để trống.');
      hasError = true;
      if (activeTab !== 'EDITOR') setActiveTab('EDITOR');
      setTimeout(() => {
        termSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    if (!definition.trim()) {
      setDefError('Định nghĩa / Giải thích (mặt sau) không được để trống.');
      hasError = true;
      if (activeTab !== 'EDITOR') setActiveTab('EDITOR');
      setTimeout(() => {
        defSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
      return;
    }

    if (hasError) return;

    setIsSaving(true);
    try {
      // Lưu thẻ lẻ: KHÔNG gán setId, setId = undefined để giữ null trong DB
      const payload = {
        term: term.trim(),
        frontQuestion: term.trim(),
        definition: definition.trim(),
        backAnswer: definition.trim(),
        technology: topic,
        tech: topic,
        targetPosition: targetPosition,
        setId: undefined,
      };

      if (isNew) {
        await adminLearningService.createFlashcard(payload);
        setFeedbackModal({
          type: 'success',
          title: 'Thêm thẻ flashcard thành công',
          message: `Thẻ flashcard "${term.trim()}" đã được tạo mới và lưu vào kho thẻ thành công.`,
          confirmText: 'Quay về kho thẻ',
          onConfirm: () => {
            setFeedbackModal(null);
            navigate('/flashcards?tab=cards', { state: { tab: 'CARDS' } });
          },
        });
      } else {
        await adminLearningService.updateFlashcard(id!, payload);
        initialDataRef.current = {
          term: term.trim(),
          definition: definition.trim(),
          topic,
          targetPosition,
        };
        setFeedbackModal({
          type: 'success',
          title: 'Cập nhật thẻ flashcard thành công',
          message: `Thẻ flashcard "${term.trim()}" đã được cập nhật thành công.`,
          confirmText: 'Quay về kho thẻ',
          onConfirm: () => {
            setFeedbackModal(null);
            navigate('/flashcards?tab=cards', { state: { tab: 'CARDS' } });
          },
        });
      }
    } catch (err: any) {
      console.error('Failed to save flashcard:', err);
      setFeedbackModal({
        type: 'danger',
        title: isNew ? 'Thêm thẻ flashcard thất bại' : 'Cập nhật thẻ flashcard thất bại',
        message: err.message || 'Không thể lưu thẻ flashcard vào hệ thống. Vui lòng kiểm tra lại kết nối và thử lại.',
        confirmText: 'Đóng',
        onConfirm: () => setFeedbackModal(null),
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="relative flex flex-col h-screen -m-4 sm:-m-5 lg:-m-6 overflow-hidden bg-slate-50/50">
      {/* 1. TOP HEADER */}
      <header className="shrink-0 border-b border-slate-200 bg-white px-4 py-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between z-10">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleNavigateBack}
            className="flex items-center gap-1.5 h-8 px-2.5 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-blue-600 transition shadow-2xs cursor-pointer font-bold text-xs"
            title="Quay lại danh sách thẻ lẻ"
          >
            <ArrowLeft className="h-4 w-4 text-slate-600 shrink-0" />
            <span className="hidden sm:inline">Quay lại</span>
          </button>

          {/* Breadcrumb link */}
          <div className="flex items-center gap-1.5 text-xs">
            <button
              type="button"
              onClick={handleNavigateBack}
              className="font-medium text-slate-500 hover:text-blue-600 transition cursor-pointer"
            >
              Kho Flashcard
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
            <button
              type="button"
              onClick={handleNavigateBack}
              className="font-medium text-slate-500 hover:text-blue-600 transition cursor-pointer"
            >
              Thẻ lẻ
            </button>
            <ChevronRight className="h-3.5 w-3.5 text-slate-300" />
            <h3 className="text-sm font-bold text-slate-800 truncate max-w-[200px] sm:max-w-xs">
              {isNew ? 'Thêm thẻ flashcard mới' : term.trim() || 'Chỉnh sửa thẻ flashcard'}
            </h3>
          </div>
        </div>

        {/* Right Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleNavigateBack}
            className="h-8 px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 h-8 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-xs font-bold text-white shadow-xs whitespace-nowrap transition disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5 shrink-0" />
            <span>{isSaving ? 'Đang lưu...' : isNew ? 'Lưu thẻ flashcard' : 'Cập nhật thẻ'}</span>
          </button>
        </div>
      </header>

      {/* 2. SUBHEADER: TAB NAVIGATION */}
      <div className="bg-white px-4 flex items-center justify-between border-b border-slate-200 shrink-0">
        <div className="inline-flex bg-white">
          <button
            type="button"
            onClick={() => setActiveTab('EDITOR')}
            className={`flex items-center gap-2 px-6 py-2.5 text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'EDITOR'
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600 font-bold'
                : 'text-slate-500 border-b-2 border-transparent hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Pencil className="h-4 w-4" />
            <span>Soạn thảo</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PREVIEW')}
            className={`flex items-center gap-2 px-6 py-2.5 text-xs font-medium transition-all cursor-pointer ${
              activeTab === 'PREVIEW'
                ? 'bg-blue-50 text-blue-600 border-b-2 border-blue-600 font-bold'
                : 'text-slate-500 border-b-2 border-transparent hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Eye className="h-4 w-4" />
            <span>Xem trước</span>
          </button>
        </div>
      </div>

      {/* 3. MAIN CONTENT BODY */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {isLoading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="flex flex-col items-center gap-3 text-slate-500 text-xs font-medium">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
              <span>Đang tải thông tin thẻ flashcard...</span>
            </div>
          </div>
        ) : activeTab === 'EDITOR' ? (
          /* TAB 1: SOẠN THẢO */
          <div className="max-w-4xl mx-auto space-y-5">
            {/* Metadata Card: Chủ đề & Vị trí tuyển dụng */}
            <div className="rounded-2xl border border-slate-300/80 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Thông tin phân loại thẻ
                </span>
                <span className="text-[11px] text-slate-400">
                  Thẻ lẻ độc lập (chưa gán vào bộ đề)
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
                    Chủ đề / Công nghệ <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 transition cursor-pointer"
                  >
                    {[
                      'Java',
                      'Spring Boot',
                      'React',
                      'TypeScript',
                      'Node.js',
                      'DevOps & Docker',
                      'Database & SQL',
                      'System Design',
                      'Chung',
                      'Khác',
                    ].map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
                    Vị trí tuyển dụng mục tiêu <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={targetPosition}
                    onChange={(e) => setTargetPosition(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 transition cursor-pointer"
                  >
                    {FLASHCARD_POSITION_OPTIONS.filter((p) => p.value !== 'ALL').map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Content Editor Card: Thuật ngữ & Định nghĩa */}
            <div className="rounded-2xl border border-slate-300/80 bg-white p-4 sm:p-5 shadow-xs space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                  Nội dung thẻ Flashcard
                </span>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md">
                  Hỗ trợ Markdown &amp; Khối mã code
                </span>
              </div>

              {/* Mặt trước: Thuật ngữ */}
              <div ref={termSectionRef} className="space-y-1.5">
                <FlashcardRichFieldEditor
                  label="Thuật ngữ (Mặt trước)"
                  value={term}
                  onChange={(val) => {
                    setTerm(val);
                    if (termError) setTermError(null);
                  }}
                  placeholder="Nhập thuật ngữ, khái niệm hoặc câu hỏi (VD: Dependency Injection là gì?)..."
                  isTerm={true}
                />
                {termError && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 pt-1">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{termError}</span>
                  </div>
                )}
              </div>

              {/* Mặt sau: Định nghĩa / Giải thích */}
              <div ref={defSectionRef} className="space-y-1.5">
                <FlashcardRichFieldEditor
                  label="Định nghĩa / Giải thích (Mặt sau)"
                  value={definition}
                  onChange={(val) => {
                    setDefinition(val);
                    if (defError) setDefError(null);
                  }}
                  placeholder="Nhập giải thích chi tiết, ý nghĩa, hoặc bấm vào nút Code </> để chèn khối mã code..."
                  isTerm={false}
                />
                {defError && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-rose-600 pt-1">
                    <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                    <span>{defError}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="flex items-center justify-end gap-3 pt-2 pb-6">
              <button
                type="button"
                onClick={handleNavigateBack}
                className="h-9 px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 shadow-2xs transition cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 h-9 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-xs font-bold text-white shadow-xs transition disabled:opacity-50 cursor-pointer"
              >
                <Save className="h-4 w-4 shrink-0" />
                <span>{isSaving ? 'Đang lưu...' : isNew ? 'Lưu thẻ flashcard' : 'Cập nhật thẻ'}</span>
              </button>
            </div>
          </div>
        ) : (
          /* TAB 2: XEM TRƯỚC (PREVIEW) */
          <div className="flex min-h-[460px] flex-col items-center justify-center bg-gradient-to-b from-blue-50/60 via-slate-50/50 to-white px-3 py-6 sm:px-8 rounded-2xl border border-slate-200">
            <div className="w-full max-w-2xl space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="flex items-center gap-2 font-bold text-blue-600">
                  <BookOpen className="h-4 w-4" />
                  Mô phỏng trải nghiệm học viên
                </span>
                <button
                  type="button"
                  onClick={() => setIsCardFlipped(!isCardFlipped)}
                  className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-blue-600 transition cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                  <span>Bấm thẻ để lật mặt ({isCardFlipped ? 'Mặt sau' : 'Mặt trước'})</span>
                </button>
              </div>

              {/* Interactive Flip Card */}
              <div
                className="perspective-[1000px] relative h-[320px] w-full cursor-pointer select-none sm:h-[360px]"
                onClick={() => setIsCardFlipped(!isCardFlipped)}
              >
                <div
                  className={`relative h-full w-full duration-500 [transform-style:preserve-3d] transition-transform ${
                    isCardFlipped ? '[transform:rotateY(180deg)]' : ''
                  }`}
                >
                  {/* Front: White Card (Thuật ngữ) */}
                  <div className="absolute inset-0 flex h-full w-full flex-col justify-between rounded-2xl border border-blue-100 bg-white p-5 shadow-[0_18px_45px_rgba(59,130,246,0.12)] sm:rounded-3xl sm:p-7 [backface-visibility:hidden]">
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-blue-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-blue-700">
                        Thuật ngữ
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {topic || 'Flashcard'} &bull; {formatPositionToVietnamese(targetPosition)}
                      </span>
                    </div>

                    <div className="my-auto flex flex-1 items-center justify-center overflow-y-auto px-2 text-center">
                      <h3
                        className={`w-full text-center ${
                          term?.includes('```')
                            ? 'text-xs sm:text-sm font-semibold leading-snug'
                            : 'text-xl sm:text-2xl font-bold leading-relaxed'
                        } text-slate-900`}
                      >
                        <InlineCodeText text={term || '(Chưa nhập thuật ngữ)'} />
                      </h3>
                    </div>

                    <div className="flex items-center justify-center text-[11px] font-medium text-slate-400">
                      Bấm vào thẻ để xem định nghĩa
                    </div>
                  </div>

                  {/* Back: White Card (Định nghĩa / Giải thích) */}
                  <div className="absolute inset-0 flex h-full w-full flex-col justify-between rounded-2xl border border-blue-200 bg-white p-5 shadow-[0_18px_45px_rgba(59,130,246,0.12)] sm:rounded-3xl sm:p-7 [transform:rotateY(180deg)] [backface-visibility:hidden]">
                    <div className="flex items-center justify-between">
                      <span className="rounded-lg bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                        Định nghĩa
                      </span>
                      <span className="text-xs font-semibold text-slate-400">
                        {topic || 'Flashcard'} &bull; {formatPositionToVietnamese(targetPosition)}
                      </span>
                    </div>

                    <div className="my-auto flex flex-1 items-center justify-center overflow-y-auto px-2 py-2 text-center">
                      <div
                        className={`w-full text-center ${
                          definition?.includes('```') ? 'text-xs sm:text-sm' : 'text-sm sm:text-base'
                        } font-medium leading-relaxed text-slate-800`}
                      >
                        <InlineCodeText text={definition || '(Chưa nhập định nghĩa)'} />
                      </div>
                    </div>

                    <div className="flex items-center justify-center text-[11px] font-medium text-slate-400">
                      Bấm vào thẻ để quay lại thuật ngữ
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 4. FEEDBACK MODAL DÙNG CHUNG */}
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

