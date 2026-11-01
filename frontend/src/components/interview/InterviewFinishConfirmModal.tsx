import React from 'react';
import { X, CheckCircle2, RefreshCw, Sparkles } from 'lucide-react';

interface InterviewFinishConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  isAutoFinish?: boolean;
}

export const InterviewFinishConfirmModal: React.FC<InterviewFinishConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  isAutoFinish = false,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-xs animate-fadeIn"
      onClick={!isLoading ? onClose : undefined}
    >
      <div
        className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6 sm:p-7 space-y-5 animate-scaleUp relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Nút đóng (ẩn khi đang tổng hợp kết quả) */}
        {!isLoading && (
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="absolute top-5 right-5 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            title="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Tiêu đề & Biểu tượng */}
        <div className="flex items-start gap-3.5 pr-6">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/40 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
            {isLoading ? (
              <Sparkles className="w-5 h-5 animate-pulse" />
            ) : (
              <CheckCircle2 className="w-5 h-5" />
            )}
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
              {isLoading
                ? 'Đang tổng hợp kết quả phỏng vấn...'
                : 'Xác nhận kết thúc phỏng vấn'}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
              {isLoading
                ? isAutoFinish
                  ? 'Bạn đã hoàn thành câu hỏi cuối cùng! Hệ thống đang phân tích và tính điểm đánh giá.'
                  : 'Hệ thống đang lưu trữ các câu trả lời và tạo báo cáo chi tiết...'
                : 'Bạn có chắc chắn muốn hoàn thành buổi phỏng vấn này sớm?'}
            </p>
          </div>
        </div>

        {/* Nội dung diễn giải / Tiến trình tổng hợp */}
        {isLoading ? (
          <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-3.5">
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Ghi nhận đầy đủ câu trả lời phỏng vấn</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-blue-700 dark:text-blue-300">
              <RefreshCw className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin shrink-0" />
              <span>Đang chấm điểm & lập báo cáo năng lực STAR...</span>
            </div>
            <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-teal-500 w-full animate-pulse rounded-full" />
            </div>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center pt-0.5">
              Hệ thống sẽ tự động chuyển hướng đến trang báo cáo chi tiết trong giây lát...
            </p>
          </div>
        ) : (
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-800 space-y-2">
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              Hệ thống sẽ tổng hợp tất cả câu trả lời bạn đã hoàn thành để chấm điểm năng lực và xuất báo cáo đánh giá chi tiết theo chuẩn STAR.
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              Lưu ý: Sau khi xác nhận kết thúc, phiên phỏng vấn sẽ được đóng lại và bạn sẽ được chuyển hướng ngay sang trang báo cáo kết quả.
            </p>
          </div>
        )}

        {/* Nhóm nút hành động */}
        {!isLoading ? (
          <div className="pt-1 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer disabled:opacity-50"
            >
              Tiếp tục phỏng vấn
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs sm:text-sm font-semibold text-white active:scale-[0.99] transition shadow-xs cursor-pointer disabled:opacity-50"
            >
              <span>Hoàn thành & Xem báo cáo</span>
            </button>
          </div>
        ) : (
          <div className="pt-1 flex items-center justify-center">
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-900/50 text-xs font-semibold text-blue-700 dark:text-blue-300">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              Đang chuẩn bị báo cáo kết quả...
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
