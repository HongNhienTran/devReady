import React from 'react';
import { Upload, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { FlashcardCardItem } from '@/types';

interface FlashcardCreateSetModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
  title: string;
  onTitleChange: (val: string) => void;
  topic: string;
  onTopicChange: (val: string) => void;
  targetPosition: string;
  onTargetPositionChange: (val: string) => void;
  cards: FlashcardCardItem[];
  onCardsChange: (cards: FlashcardCardItem[]) => void;
  onOpenImport: () => void;
  formError: string | null;
  isSubmitting: boolean;
}

export const FlashcardCreateSetModal: React.FC<FlashcardCreateSetModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  title,
  onTitleChange,
  topic,
  onTopicChange,
  targetPosition,
  onTargetPositionChange,
  cards,
  onCardsChange,
  onOpenImport,
  formError,
  isSubmitting,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Tạo Bộ Flashcard Mới" maxWidth="3xl">
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="flex items-center justify-between rounded-xl bg-blue-50/70 border border-blue-100 p-3">
          <div className="text-xs text-blue-900">
            Mỗi bộ flashcard yêu cầu <strong>tối thiểu 5 thẻ</strong>. Bạn có thể tự điền hoặc nhập từ file mẫu.
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onOpenImport}
            className="text-xs border-blue-200 bg-white text-blue-700 hover:bg-blue-50 cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Import từ file</span>
          </Button>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
            Tiêu đề bộ thẻ <span className="text-rose-500">*</span>
          </label>
          <Input
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="VD: Spring Boot & Microservices Interview"
            className="bg-white"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Chủ đề
            </label>
            <select
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="Java">Java</option>
              <option value="Spring Boot">Spring Boot</option>
              <option value="React">React</option>
              <option value="TypeScript">TypeScript</option>
              <option value="Node.js">Node.js</option>
              <option value="DevOps & Docker">DevOps & Docker</option>
              <option value="Database & SQL">Database & SQL</option>
              <option value="System Design">System Design</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Vị trí tuyển dụng
            </label>
            <select
              value={targetPosition}
              onChange={(e) => onTargetPositionChange(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800"
            >
              <option value="BACKEND_DEVELOPER">Backend Developer</option>
              <option value="FRONTEND_DEVELOPER">Frontend Developer</option>
              <option value="FULLSTACK_DEVELOPER">Fullstack Developer</option>
              <option value="DEVOPS_ENGINEER">DevOps Engineer</option>
              <option value="MOBILE_DEVELOPER">Mobile Developer</option>
            </select>
          </div>
        </div>

        {/* Cards List in Modal */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Danh sách thẻ ban đầu ({cards.length} thẻ)
            </span>
            <button
              type="button"
              onClick={() =>
                onCardsChange([
                  ...cards,
                  { term: '', definition: '', sortOrder: cards.length + 1 },
                ])
              }
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              + Thêm thẻ
            </button>
          </div>

          <div className="max-h-[260px] overflow-y-auto space-y-2.5 rounded-xl border border-slate-200 p-2 bg-slate-50/40">
            {cards.map((card, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200 bg-white p-3 shadow-xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500 font-mono">
                    Thẻ #{idx + 1}
                  </span>
                  {cards.length > 5 && (
                    <button
                      type="button"
                      onClick={() => onCardsChange(cards.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={card.term}
                  onChange={(e) => {
                    const next = [...cards];
                    next[idx].term = e.target.value;
                    onCardsChange(next);
                  }}
                  placeholder="Thuật ngữ..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                />
                <textarea
                  rows={1}
                  value={card.definition}
                  onChange={(e) => {
                    const next = [...cards];
                    next[idx].definition = e.target.value;
                    onCardsChange(next);
                  }}
                  placeholder="Định nghĩa / giải thích..."
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
                />
              </div>
            ))}
          </div>
        </div>

        {formError && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
            {formError}
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose} className="cursor-pointer">
            Hủy
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting} className="cursor-pointer">
            {isSubmitting ? 'Đang tạo...' : 'Tạo Bộ Thẻ'}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
