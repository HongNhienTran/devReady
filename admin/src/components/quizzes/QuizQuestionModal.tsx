import React from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { QuizQuestionItem } from '@/types';

interface QuizQuestionModalProps {
  isOpen: boolean;
  onClose: () => void;
  quiz: Partial<QuizQuestionItem> | null;
  onChange: (quiz: Partial<QuizQuestionItem>) => void;
  onSave: () => void;
  isSubmitting: boolean;
}

export const QuizQuestionModal: React.FC<QuizQuestionModalProps> = ({
  isOpen,
  onClose,
  quiz,
  onChange,
  onSave,
  isSubmitting,
}) => {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={quiz?.id ? 'Chỉnh sửa Câu hỏi Phỏng vấn' : 'Tạo mới Câu hỏi Phỏng vấn'}
      maxWidth="xl"
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Công nghệ / Chủ đề *"
            value={quiz?.technology || ''}
            onChange={(e) => onChange({ ...quiz, technology: e.target.value })}
            placeholder="VD: Java, React, TypeScript..."
          />

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Cấp độ *
            </label>
            <select
              value={quiz?.level || 'JUNIOR'}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => onChange({ ...quiz, level: e.target.value })}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:border-blue-500"
            >
              <option value="INTERN">Intern</option>
              <option value="FRESHER">Fresher</option>
              <option value="JUNIOR">Junior</option>
              <option value="MIDDLE">Middle</option>
              <option value="SENIOR">Senior</option>
            </select>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Nội dung câu hỏi *
          </label>
          <textarea
            rows={3}
            value={quiz?.questionText || ''}
            onChange={(e) => onChange({ ...quiz, questionText: e.target.value })}
            placeholder="Nhập câu hỏi phỏng vấn..."
            className="w-full p-3 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Tóm tắt câu trả lời (Answer Summary)
          </label>
          <textarea
            rows={2}
            value={quiz?.answerSummary || ''}
            onChange={(e) => onChange({ ...quiz, answerSummary: e.target.value })}
            placeholder="Nhập ý chính của câu trả lời..."
            className="w-full p-3 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Giải thích chi tiết (Detailed Explanation)
          </label>
          <textarea
            rows={4}
            value={quiz?.answerDetail || ''}
            onChange={(e) => onChange({ ...quiz, answerDetail: e.target.value })}
            placeholder="Nhập giải thích cặn kẽ và các trường hợp lưu ý..."
            className="w-full p-3 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-semibold text-slate-700">
            Ví dụ Code minh họa (Tùy chọn)
          </label>
          <textarea
            rows={3}
            value={quiz?.codeExamples || ''}
            onChange={(e) => onChange({ ...quiz, codeExamples: e.target.value })}
            placeholder="Nhập mã nguồn minh họa..."
            className="w-full p-3 rounded-xl bg-slate-900 font-mono text-emerald-300 border border-slate-700 text-xs outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
          <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
            Hủy
          </Button>
          <Button
            variant="primary"
            onClick={onSave}
            isLoading={isSubmitting}
            disabled={!quiz?.questionText?.trim()}
          >
            {quiz?.id ? 'Lưu thay đổi' : 'Tạo câu hỏi ngay'}
          </Button>
        </div>
      </div>
    </Modal>
  );
};
