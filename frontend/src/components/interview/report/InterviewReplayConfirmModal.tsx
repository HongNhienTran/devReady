import React, { useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';

interface InterviewReplayConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  error?: string | null;
}

export const InterviewReplayConfirmModal: React.FC<InterviewReplayConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  error = null,
}) => {
  useEffect(() => {
    if (!isOpen || isLoading) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-fadeIn"
      onClick={!isLoading ? onClose : undefined}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="interview-replay-title"
        className="w-full max-w-md bg-[#F9FBFF] dark:bg-slate-900 rounded-3xl border-2 border-[#ADCCF0] dark:border-slate-800 shadow-2xl p-6 space-y-5 animate-scaleUp relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-[#6A809E] hover:text-[#10233F] dark:hover:text-slate-300 hover:bg-[#E5EFFC] dark:hover:bg-slate-800 transition disabled:opacity-50 cursor-pointer"
          title="Đóng"
          aria-label="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-3 pr-6">
          <h3
            id="interview-replay-title"
            className="text-base sm:text-lg font-bold text-[#10233F] dark:text-white"
          >
            Phỏng vấn lại phiên này?
          </h3>
          <ul className="space-y-2 text-xs sm:text-sm text-[#435D82] dark:text-slate-300 leading-relaxed list-disc pl-4 marker:text-[#2563EB]">
            <li>Phiên phỏng vấn lại sẽ dùng đúng bộ câu hỏi của phiên hiện tại.</li>
            <li>
              Kết quả mới sẽ được <strong className="font-semibold text-[#1D4B94] dark:text-blue-300">lưu thành một phiên phỏng vấn mới</strong>.
              Báo cáo cũ vẫn được giữ nguyên trong lịch sử.
            </li>
          </ul>
          <p className="text-sm font-semibold text-[#10233F] dark:text-slate-100">
            Bạn có chắc chắn muốn phỏng vấn lại không?
          </p>
        </div>

        {error && (
          <div
            role="alert"
            className="px-3.5 py-2.5 rounded-xl bg-[#F8F1F1] dark:bg-rose-950/35 border border-[#E6CFCF] dark:border-rose-800/70 text-xs sm:text-[13px] text-[#7D3535] dark:text-rose-300"
          >
            {error}
          </div>
        )}

        <div className="pt-1 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2.5 rounded-xl bg-white border border-[#D4E1F2] dark:bg-slate-800 dark:border-slate-700 text-xs sm:text-sm font-semibold text-[#1F3352] dark:text-slate-300 hover:bg-[#F2F6FC] dark:hover:bg-slate-700 transition disabled:opacity-60 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-xs sm:text-sm font-semibold text-white active:scale-[0.99] transition disabled:opacity-70 cursor-pointer"
          >
            {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Bắt đầu phỏng vấn lại</span>
          </button>
        </div>
      </div>
    </div>
  );
};
