import React from 'react';
import { Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface FlashcardDeleteModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
  onConfirm: () => void;
}

export const FlashcardDeleteModal: React.FC<FlashcardDeleteModalProps> = ({
  isOpen,
  title,
  message,
  onClose,
  onConfirm,
}) => {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth="md">
      <div className="space-y-4">
        <p className="text-xs text-slate-600 leading-relaxed">{message}</p>
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
          <Button type="button" variant="outline" onClick={onClose} className="cursor-pointer">
            Hủy
          </Button>
          <Button
            type="button"
            variant="primary"
            onClick={onConfirm}
            className="bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5 mr-1" />
            Xóa vĩnh viễn
          </Button>
        </div>
      </div>
    </Modal>
  );
};
