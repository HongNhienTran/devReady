import React, { useState, useMemo } from 'react';
import {
  Code2,
  Pencil,
  Trash2,
  ChevronDown,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import clsx from 'clsx';
import { AdminQuestionBankItem } from '@/types';
import { InterleavedCodeRenderer } from './InterleavedCodeRenderer';
import {
  formatTargetLevelLabel,
  formatDifficultyLabel,
} from './interviewQuestionFormOptions';

interface InterviewQuestionCardProps {
  question: AdminQuestionBankItem;
  detail?: AdminQuestionBankItem;
  isLoadingDetail?: boolean;
  detailError?: string | null;
  isExpanded: boolean;
  onToggleExpand: () => void;
  onEdit: (question: AdminQuestionBankItem) => void;
  onDelete: (id: string) => void;
}

const POSITION_LABEL_MAP: Record<string, string> = {
  BACKEND_DEVELOPER: 'Backend',
  FRONTEND_DEVELOPER: 'Frontend',
  FULLSTACK_DEVELOPER: 'Fullstack',
  MOBILE_DEVELOPER: 'Mobile',
  DEVOPS_ENGINEER: 'DevOps',
  AI_ENGINEER: 'AI Engineer',
  QA_AUTOMATION: 'QA Automation',
  DATA_ENGINEER: 'Data Engineer',
};

const QUESTION_TYPE_LABEL_MAP: Record<string, string> = {
  TECHNICAL: 'Technical',
  SITUATIONAL: 'Situational',
  BEHAVIORAL: 'Behavioral',
  WARM_UP: 'Warm-up',
  CODING: 'Coding',
};

function getDifficultyPillClass(rawDifficulty?: string): string {
  const upper = (rawDifficulty || '').trim().toUpperCase();
  if (upper === 'ADVANCED' || upper === 'NÂNG CAO' || upper === 'NANG CAO') {
    return 'bg-[#FEF2F2] border-[#FECACA] text-[#DC2626]';
  }
  if (upper === 'INTERMEDIATE' || upper === 'TRUNG BÌNH' || upper === 'TRUNG BINH') {
    return 'bg-[#FFFBEB] border-[#FDE68A] text-[#D97706]';
  }
  return 'bg-[#E6F7EE] border-[#C6EBD7] text-[#1A9354]';
}

function formatPositionLabel(rawPos: string): string {
  const key = rawPos.trim().toUpperCase();
  if (POSITION_LABEL_MAP[key]) return POSITION_LABEL_MAP[key];
  return rawPos
    .trim()
    .replace(/_DEVELOPER$/i, '')
    .replace(/_ENGINEER$/i, '');
}

function formatQuestionTypeLabel(rawType?: string): string {
  if (!rawType || !rawType.trim()) return 'Technical';
  const key = rawType.trim().toUpperCase();
  return QUESTION_TYPE_LABEL_MAP[key] || rawType.trim();
}

function parseKeywords(rawTags?: string): string[] {
  if (!rawTags || !rawTags.trim()) return [];
  const trimmed = rawTags.trim();
  if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
    try {
      const arr = JSON.parse(trimmed);
      if (Array.isArray(arr)) {
        return arr.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Fallback to comma split
    }
  }
  return trimmed
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

const MAX_VISIBLE_KEYWORDS = 6;

export const InterviewQuestionCard: React.FC<InterviewQuestionCardProps> = ({
  question: q,
  detail,
  isLoadingDetail = false,
  detailError = null,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
}) => {
  const [showAllKeywords, setShowAllKeywords] = useState(false);

  const positions = useMemo(
    () =>
      q.targetPositions
        ? q.targetPositions
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean)
        : [],
    [q.targetPositions]
  );

  // Chỉ khi mở chi tiết mới nhận được tags (expectedKeywords), answerDetail (sampleAnswer) và codeExamples từ API chi tiết
  const resolvedAnswer = detail?.answerDetail ?? q.answerDetail;
  const resolvedCodeExamples = detail?.codeExamples ?? q.codeExamples;
  const resolvedTags = detail?.tags ?? q.tags;
  const resolvedSource = detail?.source ?? q.source;

  const keywords = useMemo(() => parseKeywords(resolvedTags), [resolvedTags]);
  const visibleKeywords = showAllKeywords
    ? keywords
    : keywords.slice(0, MAX_VISIBLE_KEYWORDS);
  const hiddenKeywordCount = Math.max(0, keywords.length - MAX_VISIBLE_KEYWORDS);

  const showDetailTrigger =
    q.hasDetail !== false ||
    Boolean(resolvedAnswer?.trim()) ||
    Boolean(resolvedCodeExamples && resolvedCodeExamples.trim() !== '[]') ||
    Boolean(resolvedTags?.trim());

  const isSourceUrl = Boolean(
    resolvedSource && /^https?:\/\//i.test(resolvedSource.trim())
  );

  return (
    <article className="bg-[#FFFFFF] rounded-[20px] border border-[#E2ECF5] hover:border-[#B6CFE8] shadow-[0_4px_20px_rgba(15,42,74,0.05)] px-6 py-5 sm:px-7 sm:py-6 transition duration-200">
      {/* 1. Top Header: Category + Level Pill + Sub-meta | Edit & Delete */}
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {/* Line 1: Category & Level Pill */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-2">
              <Code2
                className="w-[18px] h-[18px] text-[#2563EB] shrink-0"
                strokeWidth={2.2}
              />
              <span className="text-[15.5px] font-bold text-[#152B43]">
                {q.category || 'Chưa phân loại'}
              </span>
            </div>

            <span
              aria-hidden="true"
              className="h-4 w-[1px] bg-[#CBD8E6] shrink-0"
            />

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] border border-[#BFDBFE] text-[#1D4ED8] text-[13px] font-semibold leading-none">
              <span>{formatTargetLevelLabel(q.targetLevel)}</span>
            </span>

            <span
              className={clsx(
                'inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[13px] font-semibold leading-none',
                getDifficultyPillClass(q.difficultyLevel)
              )}
            >
              <span>{formatDifficultyLabel(q.difficultyLevel)}</span>
            </span>
          </div>

          {/* Line 2: Question Type & Target Positions with subtle dots */}
          <div className="mt-2.5 flex items-center gap-4 flex-wrap text-[13.5px] font-medium text-[#55697E]">
            <span className="inline-flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-2 h-2 rounded-full bg-[#9DB2C8] shrink-0"
              />
              <span>{formatQuestionTypeLabel(q.questionType)}</span>
            </span>

            {positions.slice(0, 3).map((pos, idx) => (
              <span key={idx} className="inline-flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full bg-[#9DB2C8] shrink-0"
                />
                <span>{formatPositionLabel(pos)}</span>
              </span>
            ))}

            {positions.length > 3 && (
              <span className="text-xs font-semibold text-[#8296AA]">
                +{positions.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Right Actions: Edit | Delete */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(q)}
            aria-label="Chỉnh sửa câu hỏi"
            title="Chỉnh sửa"
            className="p-1.5 rounded-lg text-[#55697E] hover:text-[#1769AA] hover:bg-[#EFF6FD] transition cursor-pointer"
          >
            <Pencil className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>

          <span
            aria-hidden="true"
            className="h-5 w-[1px] bg-[#DCE5F0]"
          />

          <button
            type="button"
            onClick={() => onDelete(q.id)}
            aria-label="Xóa câu hỏi"
            title="Xóa câu hỏi"
            className="p-1.5 rounded-lg text-[#55697E] hover:text-[#DC4C4C] hover:bg-[#FEF2F2] transition cursor-pointer"
          >
            <Trash2 className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </button>
        </div>
      </div>

      {/* 2. Question Content */}
      <div className="mt-4">
        {q.question.includes('{{code:') && resolvedCodeExamples ? (
          <InterleavedCodeRenderer
            text={q.question}
            codeExamples={resolvedCodeExamples}
            textClassName="text-[17px] sm:text-[18px] font-semibold text-[#0F1F33] leading-[1.55]"
          />
        ) : q.question.includes('```') ? (
          <div className="space-y-2.5">
            {q.question
              .split(/(```[a-zA-Z0-9#+_-]*[\s\S]*?```)/g)
              .map((part, pIdx) => {
                if (part.startsWith('```') && part.endsWith('```')) {
                  const match = part.match(/^```([a-zA-Z0-9#+_-]*)\s*([\s\S]*?)```$/);
                  const lang = match && match[1] ? match[1].toUpperCase() : 'CODE';
                  const code = match ? match[2].trim() : part.slice(3, -3).trim();
                  return (
                    <div
                      key={pIdx}
                      className="my-2.5 rounded-[10px] overflow-hidden border-[1.5px] border-[#334E68] bg-[#1E1E1E] text-[#F1F5F9]"
                    >
                      <div className="bg-[#161B22] px-3.5 py-1.5 text-[11px] font-mono font-semibold text-[#7CC4FA] border-b border-[#2D3748] flex items-center justify-between">
                        <span className="flex items-center gap-1.5">
                          <Code2 className="w-3.5 h-3.5 text-[#7CC4FA]" />
                          <span>{lang}</span>
                        </span>
                        <span className="text-[11px] text-[#8B949E] font-sans font-normal">
                          Đoạn mã câu hỏi
                        </span>
                      </div>
                      <pre className="p-3.5 overflow-x-auto text-[13px] font-mono text-[#F1F5F9] leading-6 whitespace-pre [tab-size:4]">
                        <code>{code}</code>
                      </pre>
                    </div>
                  );
                }
                return part.trim() ? (
                  <h4
                    key={pIdx}
                    className="text-[17px] sm:text-[18px] font-semibold text-[#0F1F33] leading-[1.55]"
                  >
                    {part.trim()}
                  </h4>
                ) : null;
              })}
          </div>
        ) : (
          <h4 className="text-[17px] sm:text-[18px] font-semibold text-[#0F1F33] leading-[1.55] whitespace-pre-wrap">
            {q.question.replace(/\{\{code:[a-zA-Z0-9_-]+\}\}/g, '').trim() || q.question}
          </h4>
        )}
      </div>

      {/* 3. Expected Keywords Pills (hiển thị ngay khi chi tiết đã được tải) */}
      {keywords.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {visibleKeywords.map((kw, idx) => (
            <span
              key={idx}
              className="px-3.5 py-1.5 rounded-full bg-[#F1F5FB] text-[#3B4E63] text-[13px] font-medium leading-snug"
            >
              {kw}
            </span>
          ))}

          {hiddenKeywordCount > 0 && !showAllKeywords && (
            <button
              type="button"
              onClick={() => setShowAllKeywords(true)}
              className="px-3.5 py-1.5 rounded-full bg-[#E9F2FF] hover:bg-[#DCEAFE] text-[#1D63DC] text-[13px] font-bold leading-snug transition cursor-pointer"
              title="Xem thêm từ khóa"
            >
              +{hiddenKeywordCount}
            </button>
          )}

          {showAllKeywords && keywords.length > MAX_VISIBLE_KEYWORDS && (
            <button
              type="button"
              onClick={() => setShowAllKeywords(false)}
              className="px-3 py-1.5 rounded-full bg-[#E9F2FF] hover:bg-[#DCEAFE] text-[#1D63DC] text-[12.5px] font-semibold leading-snug transition cursor-pointer"
            >
              Thu gọn
            </button>
          )}
        </div>
      )}

      {/* 4. Divider & Lazy-loaded Sample Answer + Code + Keywords */}
      {showDetailTrigger && (
        <div className="mt-5 pt-3.5 border-t border-[#EBF1F7]">
          <button
            type="button"
            onClick={onToggleExpand}
            className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#1D63DC] hover:text-[#0D477A] transition cursor-pointer"
          >
            <ChevronDown
              className={clsx(
                'w-4 h-4 transition-transform duration-200',
                isExpanded && 'rotate-180'
              )}
              strokeWidth={2.2}
            />
            <span>
              {isExpanded
                ? 'Thu gọn hướng dẫn lời giải mẫu & Code'
                : 'Xem hướng dẫn lời giải mẫu & Code'}
            </span>
          </button>

          {isExpanded && (
            <div className="mt-3.5 p-5 rounded-[14px] bg-[#F8FAFD] border border-[#E2ECF6] space-y-3 animate-fadeIn">
              {isLoadingDetail ? (
                <div className="py-4 flex items-center gap-2.5 text-[13.5px] text-[#55697E]">
                  <Loader2 className="w-4 h-4 text-[#1D63DC] animate-spin shrink-0" />
                  <span>Đang tải dữ liệu chi tiết câu hỏi...</span>
                </div>
              ) : detailError ? (
                <div className="flex items-center gap-2 text-xs text-[#DC4C4C] font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{detailError}</span>
                </div>
              ) : (
                <>
                  {(resolvedAnswer?.trim() ||
                    (resolvedCodeExamples && resolvedCodeExamples.trim() !== '[]')) ? (
                    <InterleavedCodeRenderer
                      text={resolvedAnswer}
                      codeExamples={resolvedCodeExamples}
                      renderUnreferencedCodes={!q.question.includes('{{code:')}
                      textClassName="text-[14.5px] text-[#1E334B] leading-relaxed"
                    />
                  ) : (
                    <p className="text-[13.5px] text-[#6E859C] italic">
                      Chưa có lời giải mẫu cho câu hỏi này.
                    </p>
                  )}

                  {resolvedSource && (
                    <div className="pt-2.5 border-t border-[#E2ECF6] text-xs text-[#6E859C]">
                      Nguồn:{' '}
                      {isSourceUrl ? (
                        <a
                          href={resolvedSource.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#1D63DC] hover:text-[#0D477A] hover:underline font-medium"
                        >
                          {resolvedSource}
                        </a>
                      ) : (
                        <span className="text-[#40566D] font-medium">{resolvedSource}</span>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
