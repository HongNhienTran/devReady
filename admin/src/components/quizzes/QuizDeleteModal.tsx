import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface QuizDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isSubmitting: boolean;
}

export const QuizDeleteModal: React.FC<QuizDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isSubmitting,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Xóa Câu Hỏi Khỏi Ngân Hàng"
      maxWidth="sm"
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600">
          Bạn có chắc chắn muốn xóa vĩnh viễn câu hỏi này khỏi Ngân hàng câu hỏi trong cơ sở dữ liệu?
        </p>
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button variant="danger" onClick={onConfirm} isLoading={isSubmitting}>
            Xác nhận xóa
          </Button>
        </div>
      </div>
    </Modal>
  );
};
