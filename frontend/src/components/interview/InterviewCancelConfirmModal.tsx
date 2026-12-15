import React from 'react';
import { X, LogOut, RefreshCw } from 'lucide-react';

interface InterviewCancelConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

/**
 * Xác nhận hủy phiên phỏng vấn: thoát ngay, không lưu điểm và không tạo báo cáo.
 */
export const InterviewCancelConfirmModal: React.FC<InterviewCancelConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-fadeIn"
      onClick={!isLoading ? onClose : undefined}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="interview-cancel-title"
        aria-describedby="interview-cancel-desc"
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 space-y-5 animate-scaleUp relative"
        onClick={(e) => e.stopPropagation()}
      >
        {isLoading ? (
          <div className="py-4 flex flex-col items-center text-center space-y-3.5">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/50 flex items-center justify-center text-rose-600 dark:text-rose-400">
              <RefreshCw className="w-6 h-6 animate-spin" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">Đang hủy phiên phỏng vấn...</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                Hệ thống đang đóng phòng phỏng vấn, vui lòng đợi trong giây lát.
              </p>
            </div>
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={onClose}
              className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              title="Đóng"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 flex items-center justify-center text-rose-600 dark:text-rose-400 shrink-0">
                <LogOut className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 id="interview-cancel-title" className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                  Hủy phiên phỏng vấn?
                </h3>
                <p id="interview-cancel-desc" className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Thoát ngay bây giờ sẽ hủy phiên phỏng vấn này, không lưu điểm số và không tạo báo cáo đánh giá.
                </p>
              </div>
            </div>

            <div className="pt-1 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                autoFocus
                className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
              >
                Tiếp tục phỏng vấn
              </button>

              <button
                type="button"
                onClick={onConfirm}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs sm:text-sm font-semibold text-white active:scale-[0.99] transition shadow-xs cursor-pointer"
              >
                <span>Hủy phỏng vấn</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
