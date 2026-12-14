import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { QuizSetItem } from '@/types';

interface QuizSetDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isDeleting: boolean;
  quizSet: QuizSetItem | null;
}

export const QuizSetDeleteModal: React.FC<QuizSetDeleteModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isDeleting,
  quizSet,
}) => {
  if (!isOpen || !quizSet) return null;

  const count =
    quizSet.totalQuestions ||
    quizSet.total ||
    quizSet.questionsCount ||
    quizSet.questions?.length ||
    0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-scaleUp">
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center border border-rose-100 shadow-2xs">
            <AlertTriangle className="w-6 h-6" />

          </div>
          <h3 className="text-base font-extrabold text-slate-900">
            Xác nhận xóa bộ đề thi?
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2">

          <p className="text-xs text-slate-600 leading-relaxed">
            Bạn có chắc chắn muốn xóa bộ đề{' '}
            <strong className="text-slate-900 font-bold">"{quizSet.title}"</strong>{' '}
            chứa <strong className="text-rose-600">{count}</strong> câu hỏi trắc nghiệm?
            Hành động này không thể hoàn tác.
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isDeleting}
            className="border-slate-200 bg-white hover:bg-slate-100 text-xs font-bold"
          >
            Hủy bỏ
          </Button>

          <Button
            variant="danger"
            size="sm"
            onClick={onConfirm}
            disabled={isDeleting}
            className="text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md shadow-rose-500/20"
          >
            {isDeleting ? 'Đang xóa...' : 'Xác Nhận Xóa'}
          </Button>
        </div>
      </div>
    </div>
  );
};
