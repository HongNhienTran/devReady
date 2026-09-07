import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { CandidateItem } from '@/types';

interface CandidateStatusModalProps {
  isOpen: boolean;
  onClose: () => void;
  candidate: CandidateItem | null;
  onConfirm: () => void;
  isUpdating: boolean;
}

export const CandidateStatusModal: React.FC<CandidateStatusModalProps> = ({
  isOpen,
  onClose,
  candidate,
  onConfirm,
  isUpdating,
}) => {
  const isLocking = candidate?.status === 'ACTIVE';

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isLocking ? 'Khóa tài khoản ứng viên' : 'Mở khóa tài khoản ứng viên'}
      maxWidth="md"
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-700 leading-relaxed">
          Bạn có chắc chắn muốn {isLocking ? 'khóa' : 'mở khóa'} tài khoản của ứng viên{' '}
          <strong className="text-slate-900">{candidate?.fullName}</strong> ({candidate?.email}) không?
        </p>

        <p className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
          {isLocking
            ? 'Khi bị khóa, ứng viên này sẽ không thể đăng nhập hoặc tạo phiên phỏng vấn mới.'
            : 'Sau khi mở khóa, ứng viên có thể đăng nhập và sử dụng hệ thống bình thường.'}
        </p>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose} disabled={isUpdating}>
            Hủy bỏ
          </Button>
          <Button
            variant={isLocking ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={isUpdating}
          >
            {isLocking ? 'Xác nhận khóa' : 'Mở khóa ngay'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
