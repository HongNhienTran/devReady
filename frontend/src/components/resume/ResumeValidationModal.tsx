import React from 'react';
import { X } from 'lucide-react';

export interface MissingFieldItem {
  id: string;
  step: 1 | 2;
  title: string;
  hint: string;
}

interface ResumeValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  missingFields: MissingFieldItem[];
  onGoToStep: (step: 1 | 2) => void;
}

export const ResumeValidationModal: React.FC<ResumeValidationModalProps> = ({
  isOpen,
  onClose,
  missingFields,
  onGoToStep,
}) => {
  if (!isOpen) return null;

  const firstMissingStep = missingFields[0]?.step || 1;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg sm:max-w-xl bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl p-6 sm:p-8 space-y-5 animate-scaleUp relative"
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

        {/* Tiêu đề & Lời nhắc */}
        <div className="pr-6">
          <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Thông tin chưa đầy đủ
          </h3>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
            Vui lòng hoàn thiện các mục dưới đây để AI có thể đánh giá CV chính xác:
          </p>
        </div>

        {/* Danh sách các mục còn thiếu (tối giản, tự nhiên) */}
        <div className="space-y-2.5">
          {missingFields.map((field) => (
            <div
              key={field.id}
              onClick={() => {
                onGoToStep(field.step);
                onClose();
              }}
              className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 hover:border-blue-400 dark:hover:border-blue-500 transition cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {field.title}
                </span>
                <span className="text-[11px] font-medium text-blue-600 dark:text-blue-400 shrink-0">
                  Bước {field.step}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                {field.hint}
              </p>
            </div>
          ))}
        </div>

        {/* Nút hành động */}
        <div className="pt-1">
          <button
            type="button"
            onClick={() => {
              onGoToStep(firstMissingStep);
              onClose();
            }}
            className="w-full py-3 px-5 rounded-xl font-semibold text-sm text-white bg-blue-600 hover:bg-blue-700 active:scale-[0.99] transition shadow-xs cursor-pointer text-center"
          >
            Bổ sung thông tin
          </button>
        </div>
      </div>
    </div>
  );
};
