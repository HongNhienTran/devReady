import React from 'react';
import { X, ShieldAlert } from 'lucide-react';

interface InterviewNavigationBlockedModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const InterviewNavigationBlockedModal: React.FC<InterviewNavigationBlockedModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-7 space-y-5 animate-scaleUp relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nút đóng */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          title="Đóng"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header với Icon tối giản */}
        <div className="flex items-start gap-3.5 pr-6">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/40 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              Bạn đang trong buổi phỏng vấn
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              Hành vi chuyển trang bị tạm khóa trong khi phiên phỏng vấn đang diễn ra
            </p>
          </div>
        </div>

        {/* Nội dung nhắc nhở tối giản */}
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
          <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
            Để đảm bảo tính liên tục và điểm tập trung (Focus Score), bạn không thể điều hướng bằng thanh menu hoặc chân trang.
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Nếu bạn muốn kết thúc buổi phỏng vấn để nhận kết quả đánh giá, vui lòng sử dụng nút <strong>&quot;Hoàn thành phỏng vấn&quot;</strong> trực tiếp trên màn hình phỏng vấn.
          </p>
        </div>

        {/* Nút hành động */}
        <div className="pt-1 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-semibold text-xs sm:text-sm text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition shadow-xs cursor-pointer text-center"
          >
            Tiếp tục phỏng vấn
          </button>
        </div>
      </div>
    </div>
  );
};
