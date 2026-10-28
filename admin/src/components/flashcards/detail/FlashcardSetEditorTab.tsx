import React, { useMemo } from 'react';
import { AlertCircle, Plus } from 'lucide-react';
import { FlashcardCardItem } from '@/types';
import { FlashcardRichCardItem } from './FlashcardRichCardItem';

interface FlashcardSetEditorTabProps {
  title: string;
  onTitleChange: (val: string) => void;
  titleError?: string | null;
  topic: string;
  onTopicChange: (val: string) => void;
  targetPosition: string;
  onTargetPositionChange: (val: string) => void;
  topicOptions: string[];
  positionOptions: string[];
  cards: FlashcardCardItem[];
  duplicateCardIndices?: Set<number>;
  onUpdateCard: (index: number, field: 'term' | 'definition', value: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDeleteCard: (index: number) => void;
  onAddBlankCard: () => void;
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
  titleError,
  topic,
  onTopicChange,
  targetPosition,
  onTargetPositionChange,
  topicOptions,
  positionOptions,
  cards,
  duplicateCardIndices,
  onUpdateCard,
  onMoveUp,
  onMoveDown,
  onDeleteCard,
  onAddBlankCard,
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
            Tên bộ thẻ <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder="VD: Spring Boot & Microservices Interview Questions"
            className={`w-full rounded-xl border px-3.5 py-2 text-sm font-bold placeholder:text-slate-400 focus:outline-none transition ${
              titleError
                ? 'border-rose-400 bg-rose-50/40 text-rose-950 focus:border-rose-500 focus:ring-1 focus:ring-rose-500'
                : 'border-slate-300 bg-white text-slate-900 focus:border-blue-600 focus:ring-1 focus:ring-blue-600'
            }`}
          />
          {titleError && (
            <div className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-rose-600">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{titleError}</span>
            </div>
          )}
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
        </div>
        <div className="text-[11px]">
          {cards.length < 5 ? (
            <span className="font-bold text-amber-800 bg-amber-50 border border-amber-300 rounded-lg px-2.5 py-1">
              Yêu cầu tối thiểu 5 thẻ (còn thiếu {5 - cards.length} thẻ)
            </span>
          ) : (
            <span
              className={`font-bold border rounded-lg px-2.5 py-1 ${completedCardCount < cards.length
                ? "text-blue-800 bg-blue-50 border-blue-300"
                : "text-emerald-800 bg-emerald-50 border-emerald-300"
                }`}
            >
              Thẻ hợp lệ {completedCardCount}/{cards.length} thẻ
            </span>
          )}
        </div>
      </div>

      {/* 3. DANH SÁCH CÁC THẺ FLASHCARD */}
      <div className="space-y-4">
        {cards.map((card, idx) => (
          <FlashcardRichCardItem
            key={idx}
            index={idx}
            totalCards={cards.length}
            card={card}
            isDuplicate={duplicateCardIndices?.has(idx)}
            onUpdateCard={onUpdateCard}
            onMoveUp={onMoveUp}
            onMoveDown={onMoveDown}
            onDeleteCard={onDeleteCard}
          />
        ))}
      </div>

      {/* Thanh chân trang: Ghi chú định dạng & Nút thêm thẻ mới theo thiết kế */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3 pb-8">


        <button
          type="button"
          onClick={onAddBlankCard}
          className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-white hover:bg-blue-50 px-4 py-2 text-xs font-bold text-blue-600 shadow-2xs transition cursor-pointer"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          <span>Thêm thẻ mới</span>
        </button>
      </div>
    </div>
  );
};