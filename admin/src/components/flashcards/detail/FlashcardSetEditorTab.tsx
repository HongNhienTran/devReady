import React, { useEffect, useRef, useMemo } from 'react';
import { MoveUp, MoveDown, Trash2, Plus, Save, Sparkles } from 'lucide-react';
import { FlashcardCardItem } from '@/types';

// Component phụ giúp Textarea tự động giãn chiều cao
interface AutoResizeTextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  value: string;
}

const AutoResizeTextarea: React.FC<AutoResizeTextareaProps> = ({ value, className, ...props }) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      className={`${className} resize-none overflow-hidden`}
      {...props}
    />
  );
};

interface FlashcardSetEditorTabProps {
  title: string;
  onTitleChange: (val: string) => void;
  topic: string;
  onTopicChange: (val: string) => void;
  targetPosition: string;
  onTargetPositionChange: (val: string) => void;
  topicOptions: string[];
  positionOptions: string[];
  cards: FlashcardCardItem[];
  onUpdateCard: (index: number, field: 'term' | 'definition', value: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDeleteCard: (index: number) => void;
  onAddBlankCard: () => void;
  onSave: () => void;
  isSaving: boolean;
  isCreatingNewSet: boolean;
}

const formatPositionLabel = (pos: string) => {
  const map: Record<string, string> = {
    BACKEND_DEVELOPER: 'Backend Developer',
    FRONTEND_DEVELOPER: 'Frontend Developer',
    FULLSTACK_DEVELOPER: 'Fullstack Developer',
    DEVOPS_ENGINEER: 'DevOps Engineer',
    MOBILE_DEVELOPER: 'Mobile Developer',
    DATA_ENGINEER: 'Data Engineer',
    QA_QC_ENGINEER: 'QA / QC Engineer',
    SECURITY_ENGINEER: 'Security Engineer',
    OTHER: 'Vị trí khác',
  };
  return map[pos] || pos.replace(/_/g, ' ');
};

export const FlashcardSetEditorTab: React.FC<FlashcardSetEditorTabProps> = ({
  title,
  onTitleChange,
  topic,
  onTopicChange,
  targetPosition,
  onTargetPositionChange,
  topicOptions,
  positionOptions,
  cards,
  onUpdateCard,
  onMoveUp,
  onMoveDown,
  onDeleteCard,
  onAddBlankCard,
  onSave,
  isSaving,
  isCreatingNewSet,
}) => {
  // Ensure current topic and position exist in options list
  const displayTopics = useMemo(() => {
    const list = [...topicOptions];
    if (!list.includes('OTHER')) list.push('OTHER');
    if (topic && !list.includes(topic)) list.unshift(topic);
    return list;
  }, [topicOptions, topic]);

  const displayPositions = useMemo(() => {
    const list = [...positionOptions];
    if (targetPosition && !list.includes(targetPosition)) list.unshift(targetPosition);
    return list;
  }, [positionOptions, targetPosition]);

  const completedCardCount = useMemo(() => {
    return cards.filter((c) => c.term.trim() && c.definition.trim()).length;
  }, [cards]);

  return (
    <div className="max-w-5xl mx-auto space-y-4">
      {/* 1. KHỐI THÔNG TIN BỘ FLASHCARD (METADATA) */}
      <div className="rounded-xl border border-slate-300 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
        {/* Tiêu đề bộ thẻ */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
            Tiêu đề bộ thẻ <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="VD: Spring Boot & Microservices Interview Questions"
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 transition"
          />
        </div>

        {/* Chủ đề & Vị trí */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Chủ đề / Công nghệ <span className="text-rose-500">*</span>
            </label>
            <select
              value={topic}
              onChange={(e) => onTopicChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 transition cursor-pointer"
            >
              {displayTopics.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'OTHER' ? 'Khác' : opt}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-800 mb-1">
              Vị trí tuyển dụng mục tiêu <span className="text-rose-500">*</span>
            </label>
            <select
              value={targetPosition}
              onChange={(e) => onTargetPositionChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 transition cursor-pointer"
            >
              {displayPositions.map((opt) => (
                <option key={opt} value={opt}>
                  {formatPositionLabel(opt)}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* 2. THANH TIÊU ĐỀ DANH SÁCH THẺ */}
      <div className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Danh sách thẻ Flashcard
          </span>
          <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
            {cards.length} thẻ
          </span>
        </div>
        <div className="text-[11px]">
          {cards.length < 5 ? (
            <span className="font-bold text-amber-800 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1">
              ⚠️ Yêu cầu tối thiểu 5 thẻ (còn thiếu {5 - cards.length} thẻ)
            </span>
          ) : completedCardCount < cards.length ? (
            <span className="font-bold text-blue-800 bg-blue-50 border border-blue-300 rounded-lg px-2.5 py-1">
              Đã hoàn thành {completedCardCount}/{cards.length} thẻ
            </span>
          ) : (
            <span className="font-bold text-emerald-800 bg-emerald-50 border border-emerald-300 rounded-lg px-2.5 py-1">
              ✓ Hoàn thành {cards.length} thẻ
            </span>
          )}
        </div>
      </div>

      {/* 3. DANH SÁCH CÁC THẺ FLASHCARD */}
      <div className="space-y-3">
        {cards.map((card, idx) => (
          <div
            key={idx}
            className="rounded-xl border border-slate-300 bg-white p-3.5 shadow-xs hover:border-blue-500 transition"
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded bg-blue-500 text-[11px] font-bold text-white font-mono shadow-2xs">
                  #{idx + 1}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => onMoveUp(idx)}
                  disabled={idx === 0}
                  title="Di chuyển lên"
                  className="rounded p-1 text-slate-600 hover:text-blue-700 hover:bg-blue-50 disabled:opacity-20 cursor-pointer"
                >
                  <MoveUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onMoveDown(idx)}
                  disabled={idx === cards.length - 1}
                  title="Di chuyển xuống"
                  className="rounded p-1 text-slate-600 hover:text-blue-700 hover:bg-blue-50 disabled:opacity-20 cursor-pointer"
                >
                  <MoveDown className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteCard(idx)}
                  title="Xóa thẻ"
                  className="rounded p-1 text-rose-500 hover:bg-rose-50 transition cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-3 md:flex-row">
              {/* Front: Term */}
              <div className="md:w-5/12">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Thuật ngữ / Câu hỏi
                </label>
                <AutoResizeTextarea
                  rows={2}
                  value={card.term}
                  onChange={(e) => onUpdateCard(idx, 'term', e.target.value)}
                  placeholder="Nhập thuật ngữ hoặc câu hỏi..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none transition"
                />
              </div>

              {/* Back: Definition */}
              <div className="flex-1">
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-700 mb-1">
                  Định nghĩa / Giải thích
                </label>
                <AutoResizeTextarea
                  rows={2}
                  value={card.definition}
                  onChange={(e) => onUpdateCard(idx, 'definition', e.target.value)}
                  placeholder="Nhập định nghĩa hoặc giải thích chi tiết..."
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:ring-1 focus:ring-blue-600 focus:outline-none transition"
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Nút thêm thẻ mới */}
      <button
        type="button"
        onClick={onAddBlankCard}
        className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 bg-white hover:bg-blue-50/40 py-3.5 text-xs font-bold text-slate-800 hover:border-blue-500 hover:text-blue-600 transition cursor-pointer"
      >
        <Plus className="h-4 w-4 text-blue-600" />
        <span>Thêm thẻ mới (#{cards.length + 1})</span>
      </button>

      {/* Thanh hành động lưu ở cuối trang */}
      <div className="flex items-center justify-between pt-3 pb-6 border-t border-slate-300">
        <span className="text-xs font-semibold text-slate-700">
          Tổng cộng: <strong>{cards.length} thẻ</strong> (tối thiểu 5 thẻ)
        </span>
        <button
          type="button"
          onClick={onSave}
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white shadow-xs whitespace-nowrap transition disabled:opacity-50 cursor-pointer"
        >
          {isSaving ? (
            <Sparkles className="h-4 w-4 animate-spin shrink-0" />
          ) : (
            <Save className="h-4 w-4 shrink-0" />
          )}
          <span>{isSaving ? 'Đang lưu...' : isCreatingNewSet ? 'Tạo bộ thẻ' : 'Lưu thay đổi'}</span>
        </button>
      </div>
    </div>
  );
};