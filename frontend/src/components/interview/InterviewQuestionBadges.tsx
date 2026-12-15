import React from 'react';
import { Layers, Tag, CornerDownRight } from 'lucide-react';
import { getQuestionLabels, type QuestionLabelInput } from '@/utils/interviewQuestionLabels';

interface InterviewQuestionBadgesProps {
  question?: QuestionLabelInput | null;
  /** Ẩn badge module để tiết kiệm chỗ (VD: header hẹp trên mobile) */
  hideModule?: boolean;
  size?: 'xs' | 'sm';
  className?: string;
}

const TYPE_STYLES: Record<string, string> = {
  WARM_UP: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60',
  TECHNICAL: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800/60',
  SITUATIONAL: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-950/40 dark:text-violet-300 dark:border-violet-800/60',
  BEHAVIORAL: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60',
  FOLLOW_UP: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/60',
};

const FOLLOW_UP_STYLE = TYPE_STYLES.FOLLOW_UP;
const MODULE_STYLE =
  'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700';

/**
 * Nhãn tiếng Việt cho câu hỏi phỏng vấn: loại câu hỏi, module kỹ năng và "Hỏi sâu" nếu là câu follow-up.
 */
export const InterviewQuestionBadges: React.FC<InterviewQuestionBadgesProps> = ({
  question,
  hideModule = false,
  size = 'xs',
  className = '',
}) => {
  const labels = getQuestionLabels(question);
  if (!labels.typeLabel && !labels.moduleLabel && !labels.isFollowUp) return null;

  const sizeClass = size === 'sm' ? 'text-xs px-2.5 py-1' : 'text-[11px] px-2 py-0.5';
  const base = `inline-flex items-center gap-1 rounded-full border font-bold leading-none whitespace-nowrap ${sizeClass}`;
  const typeKey = String(question?.questionType || '').toUpperCase();

  return (
    <span className={`inline-flex flex-wrap items-center gap-1.5 ${className}`}>
      {labels.typeLabel && (
        <span className={`${base} ${TYPE_STYLES[typeKey] || MODULE_STYLE}`} title="Loại câu hỏi">
          <Tag className="w-3 h-3" aria-hidden="true" />
          {labels.typeLabel}
        </span>
      )}
      {labels.showFollowUpBadge && (
        <span className={`${base} ${FOLLOW_UP_STYLE}`} title="Câu hỏi đào sâu dựa trên câu trả lời trước">
          <CornerDownRight className="w-3 h-3" aria-hidden="true" />
          Hỏi sâu
        </span>
      )}
      {!hideModule && labels.moduleLabel && (
        <span
          className={`${base} ${MODULE_STYLE}`}
          title={labels.category ? `Chủ đề: ${labels.category}` : 'Nhóm kỹ năng'}
        >
          <Layers className="w-3 h-3" aria-hidden="true" />
          {labels.moduleLabel}
        </span>
      )}
    </span>
  );
};
