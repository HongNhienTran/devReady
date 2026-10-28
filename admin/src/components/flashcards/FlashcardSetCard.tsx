import React from 'react';
import { Layers, CheckCircle2, AlertTriangle, Users, Trash2, MoreHorizontal } from 'lucide-react';
import { FlashcardSetItem } from '@/types';

interface FlashcardSetCardProps {
  set: FlashcardSetItem;
  onNavigateDetail: (id: string) => void;
  onDelete: (set: FlashcardSetItem) => void;
}

interface Palette {
  cardBg: string;
  cardBorder: string;
  posBg: string;
  posText: string;
  iconColor: string;
}

const PALETTES: Palette[] = [
  // 0: Sky Blue (Frontend Java / Default Blue)
  {
    cardBg: 'bg-[#EBF3FE]',
    cardBorder: 'border-[#D4E4FC]',
    posBg: 'bg-[#D8E7FD]',
    posText: 'text-[#2563EB]',
    iconColor: 'text-[#2563EB]',
  },
  // 1: Soft Purple (Frontend JavaScript / Mobile)
  {
    cardBg: 'bg-[#F3F0FF]',
    cardBorder: 'border-[#E6DCFE]',
    posBg: 'bg-[#EADBFE]',
    posText: 'text-[#7C3AED]',
    iconColor: 'text-[#7C3AED]',
  },
  // 2: Warm Amber / Yellow (Backend Database)
  {
    cardBg: 'bg-[#FEF9E6]',
    cardBorder: 'border-[#FCECB8]',
    posBg: 'bg-[#FEEBB8]',
    posText: 'text-[#B45309]',
    iconColor: 'text-[#B45309]',
  },
  // 3: Mint Green (Backend Java)
  {
    cardBg: 'bg-[#EDFAF1]',
    cardBorder: 'border-[#D0F2DD]',
    posBg: 'bg-[#D2F4DE]',
    posText: 'text-[#16A34A]',
    iconColor: 'text-[#16A34A]',
  },
  // 4: Cyan / Teal (DevOps)
  {
    cardBg: 'bg-[#E7F7F6]',
    cardBorder: 'border-[#C4EFEA]',
    posBg: 'bg-[#C4EFEA]',
    posText: 'text-[#0D9488]',
    iconColor: 'text-[#0D9488]',
  },
  // 5: Soft Pink (Fullstack)
  {
    cardBg: 'bg-[#FDF0F3]',
    cardBorder: 'border-[#FCD3DC]',
    posBg: 'bg-[#FCD9E1]',
    posText: 'text-[#E11D48]',
    iconColor: 'text-[#E11D48]',
  },
];

const getCardPalette = (position?: string, topic?: string, id?: string): Palette => {
  const pos = (position || '').toUpperCase();
  const top = (topic || '').toUpperCase();

  if (pos.includes('DEVOPS')) return PALETTES[4]; // Teal
  if (pos.includes('FULLSTACK')) return PALETTES[5]; // Pink
  if (pos.includes('FRONTEND')) {
    if (top.includes('SCRIPT') || top.includes('JS') || top.includes('REACT')) return PALETTES[1]; // Purple
    return PALETTES[0]; // Sky Blue
  }
  if (pos.includes('BACKEND')) {
    if (top.includes('DATA') || top.includes('SQL')) return PALETTES[2]; // Warm Amber
    return PALETTES[3]; // Mint Green
  }
  if (pos.includes('MOBILE')) return PALETTES[1]; // Purple

  // Fallback hash
  const hash = Math.abs(
    (String(id || '') + pos + top).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  );
  return PALETTES[hash % PALETTES.length];
};

export const FlashcardSetCard: React.FC<FlashcardSetCardProps> = ({
  set,
  onNavigateDetail,
  onDelete,
}) => {
  const totalCards = set.total || set.cardsCount || set.cards?.length || set.flashcards?.length || 0;
  const attemptCount = set.attemptCount ?? 0;
  const canDelete = attemptCount === 0;
  const palette = getCardPalette(set.targetPosition, set.topic, set.id);

  return (
    <div
      onClick={() => onNavigateDetail(set.id)}
      className={`group relative flex min-h-[195px] flex-col justify-between rounded-[22px] border p-5 transition-all duration-200 hover:shadow-md cursor-pointer ${palette.cardBg} ${palette.cardBorder}`}
    >
      <div>
        {/* Top Row: Tags & Action */}
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Target Position Pill */}
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-bold tracking-wide ${palette.posBg} ${palette.posText}`}
            >
              {set.targetPosition || 'FRONTEND_DEVELOPER'}
            </span>

            {/* Topic Pill */}
            <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-slate-700 shadow-2xs">
              {set.topic || 'General'}
            </span>
          </div>


        </div>

        {/* Set Title */}
        <h3
          className="text-[17px] font-bold text-slate-900 line-clamp-1 hover:text-blue-600 transition leading-snug mb-3.5"
          title={set.title}
        >
          {set.title}
        </h3>

        {/* Badges: Card Count & Requirement */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Card Count Pill */}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-2xs">
            <Layers className={`h-4 w-4 ${palette.iconColor}`} />
            {totalCards} thẻ
          </span>


        </div>
      </div>

      {/* Bottom Row: Lượt tham gia & Nút Xóa */}
      <div className="mt-4 flex items-center justify-between pt-2">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-800">
          <Users className="h-4 w-4 text-slate-600" />
          <span>{attemptCount} lượt tham gia</span>
        </div>

        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            if (canDelete) onDelete(set);
          }}
          disabled={!canDelete}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-rose-500 hover:bg-rose-50 transition shadow-2xs cursor-pointer disabled:cursor-not-allowed disabled:text-slate-300 disabled:opacity-40"
          title={canDelete ? 'Xóa bộ thẻ này' : 'Không thể xóa vì bộ thẻ đã có lượt tham gia'}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};
