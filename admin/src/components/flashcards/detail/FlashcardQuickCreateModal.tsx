import React, { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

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
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTitle.trim()) return;
    try {
      setIsSubmitting(true);
      await onCreate({
        title: quickTitle.trim(),
        topic: quickTopic,
        targetPosition: quickPosition,
      });
      setQuickTitle('');
      onClose();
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
              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800"
            >
              <option value="Java">Java</option>
              <option value="Spring Boot">Spring Boot</option>
              <option value="React">React</option>
              <option value="DevOps">DevOps</option>
              <option value="Database">Database</option>
              <option value="System Design">System Design</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Vị trí
            </label>
            <select
              value={quickPosition}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setQuickPosition(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs text-slate-800"
            >
              <option value="BACKEND_DEVELOPER">Backend</option>
              <option value="FRONTEND_DEVELOPER">Frontend</option>
              <option value="FULLSTACK_DEVELOPER">Fullstack</option>
              <option value="DEVOPS_ENGINEER">DevOps</option>
            </select>
          </div>
        </div>

        <p className="text-[11px] text-slate-400">
          * Bộ thẻ mới sẽ được khởi tạo với 5 thẻ mẫu chuẩn và bạn có thể chỉnh sửa ngay.
        </p>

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
            disabled={isSubmitting || !quickTitle.trim()}
          >
            {isSubmitting ? 'Đang tạo...' : 'Tạo & Chuyển Đến'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
