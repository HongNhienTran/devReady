import React from 'react';
import { AlertTriangle, AlertCircle, CheckCircle2, HelpCircle, Info, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export type FlashcardFeedbackType = 'warning' | 'danger' | 'success' | 'info' | 'confirm';

export interface FlashcardFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  type?: FlashcardFeedbackType;
  title: string;
  message?: string | React.ReactNode;

  // Nút hành động chính (Primary Action)
  confirmText?: string;
  onConfirm?: () => void;
  confirmVariant?: 'primary' | 'danger' | 'secondary';

  // Nút hành động phụ / Hủy (Secondary Action)
  cancelText?: string;
  onCancel?: () => void;
  cancelVariant?: 'secondary' | 'outline' | 'danger' | 'ghost';

  isLoading?: boolean;
}

export const FlashcardFeedbackModal: React.FC<FlashcardFeedbackModalProps> = ({
  isOpen,
  onClose,
  type = 'info',
  title,
  message,
  confirmText = 'Đồng ý',
  onConfirm,
  confirmVariant = 'primary',
  cancelText,
  onCancel,
  cancelVariant = 'outline',
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const renderIcon = () => {
    switch (type) {
      case 'warning':
        return (
          <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center border border-amber-200 dark:border-amber-900/60 shadow-2xs">
            <AlertTriangle className="w-6 h-6" />
          </div>
        );
      case 'danger':
        return (
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center border border-rose-200 dark:border-rose-900/60 shadow-2xs">
            <AlertCircle className="w-6 h-6" />
          </div>
        );
      case 'success':
        return (
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center border border-emerald-200 dark:border-emerald-900/60 shadow-2xs">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        );
      case 'confirm':
        return (
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200 dark:border-blue-900/60 shadow-2xs">
            <HelpCircle className="w-6 h-6" />
          </div>
        );
      case 'info':
      default:
        return (
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center border border-blue-200 dark:border-blue-900/60 shadow-2xs">
            <Info className="w-6 h-6" />
          </div>
        );
    }
  };

  const handleConfirmClick = () => {
    if (onConfirm) {
      onConfirm();
    } else {
      onClose();
    }
  };

  const handleCancelClick = () => {
    if (onCancel) {
      onCancel();
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 dark:border-slate-800 space-y-5 animate-scaleUp">
        {/* Header với Icon & nút đóng */}
        <div className="flex items-start justify-between">
          <div className='flex flex-row items-center gap-2'>
            {renderIcon()}
            <h3 className="text-base font-black text-slate-900 dark:text-white">
              {title}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            title="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nội dung thông báo */}
        <div className="space-y-2">

          {typeof message === 'string' ? (
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {message}
            </p>
          ) : (
            message
          )}
        </div>

        {/* Các nút hành động thể hiện rõ chức năng */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {cancelText && (
            <Button
              type="button"
              variant={cancelVariant}
              size="sm"
              onClick={handleCancelClick}
              disabled={isLoading}
              className="text-xs font-bold"
            >
              {cancelText}
            </Button>
          )}

          {confirmText && (
            <Button
              type="button"
              variant={confirmVariant}
              size="sm"
              onClick={handleConfirmClick}
              isLoading={isLoading}
              className="text-xs font-bold"
            >
              {confirmText}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
