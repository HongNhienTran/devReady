import React, { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { adminLearningService } from '@/services/adminLearningService';

interface FlashcardQuickCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: { title: string; topic: string; targetPosition: string }) => Promise<void>;
}

export const FlashcardQuickCreateModal: React.FC<FlashcardQuickCreateModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [quickTitle, setQuickTitle] = useState('');
  const [quickTopic, setQuickTopic] = useState('Java');
  const [quickPosition, setQuickPosition] = useState('BACKEND_DEVELOPER');
  const [topics, setTopics] = useState<string[]>([]);
  const [positions, setPositions] = useState<string[]>([]);
  const [isLoadingOptions, setIsLoadingOptions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setSubmitError(null);

    const loadFilterOptions = async () => {
      setIsLoadingOptions(true);
      try {
        const response = await adminLearningService.getFlashcardFilterOptions();
        const nextTopics = response.data?.technologies || [];
        const nextPositions = response.data?.positions || [];

        setTopics(nextTopics);
        setPositions(nextPositions);
        setQuickTopic((current) =>
          nextTopics.includes(current) ? current : nextTopics[0] || ''
        );
        setQuickPosition((current) =>
          nextPositions.includes(current) ? current : nextPositions[0] || ''
        );
      } catch (error) {
        console.error('Failed to load flashcard filter options:', error);
        setTopics([]);
        setPositions([]);
      } finally {
        setIsLoadingOptions(false);
      }
    };

    loadFilterOptions();
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim() || !quickTopic || !quickPosition) return;
    try {
      setIsSubmitting(true);
      setSubmitError(null);
      await onCreate({
        title: quickTitle.trim(),
        topic: quickTopic,
        targetPosition: quickPosition,
      });
      setQuickTitle('');
      onClose();
    } catch (error: any) {
      setSubmitError(
        error?.data?.message || error?.message || 'Không thể tạo bộ flashcard. Vui lòng thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Tạo Nhanh Bộ Flashcard Mới"
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Tiêu đề bộ thẻ <span className="text-rose-500">*</span>
          </label>
          <Input
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="VD: System Design Interview"
            className="bg-white text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Chủ đề
            </label>
            <select
              value={quickTopic}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setQuickTopic(e.target.value)}
              disabled={isLoadingOptions || topics.length === 0}
              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800"
            >
              {isLoadingOptions ? (
                <option value="">Đang tải chủ đề...</option>
              ) : topics.length === 0 ? (
                <option value="">Không có chủ đề</option>
              ) : (
                topics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Vị trí
            </label>
            <select
              value={quickPosition}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setQuickPosition(e.target.value)}
              disabled={isLoadingOptions || positions.length === 0}
              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800"
            >
              {isLoadingOptions ? (
                <option value="">Đang tải vị trí...</option>
              ) : positions.length === 0 ? (
                <option value="">Không có vị trí</option>
              ) : (
                positions.map((position) => (
                  <option key={position} value={position}>
                    {position.replace(/_/g, ' ')}
                  </option>
                ))
              )}
            </select>
          </div>
        </div>

        <p className="text-[11px] text-slate-400">
          * Bộ thẻ mới sẽ được khởi tạo với 5 thẻ trống. Vui lòng nhập đủ thuật ngữ và định nghĩa trước khi lưu.
        </p>

        {submitError && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 p-2 text-xs text-rose-700">
            {submitError}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
          >
            Hủy
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={isSubmitting || isLoadingOptions || !quickTitle.trim() || !quickTopic || !quickPosition}
          >
            {isSubmitting ? 'Đang tạo...' : 'Tạo và nhập card'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
