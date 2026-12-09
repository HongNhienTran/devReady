import React, { useState } from 'react';
import { Check, Copy, Loader2, RotateCcw } from 'lucide-react';
import { StarRewriteData } from '@/types';
import { FormattedInterviewContent } from '../FormattedInterviewContent';

interface StarRewriteCardProps {
  data: StarRewriteData;
  isRetrying?: boolean;
  retryStillFallback?: boolean;
  onRetryAi?: () => void;
}

type StarBadgeKey = 'S' | 'T' | 'A' | 'R';

interface StarStepItem {
  badge: StarBadgeKey;
  enTitle: string;
  viSubtitle: string;
  content: string;
  containerClass: string;
  badgeClass: string;
}

interface ParsedActionSteps {
  intro: string;
  steps: string[];
}

/**
 * Tách các mục đánh số "1. ... 2. ..." bị viết liền trên cùng một dòng (bỏ qua phần nằm trong inline code `...`)
 */
function normalizeInlineNumberedSteps(raw: string): string {
  let inBacktick = false;
  let result = '';

  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === '`') {
      inBacktick = !inBacktick;
      result += ch;
      continue;
    }

    if (!inBacktick && /[:.!?;]/.test(ch)) {
      const rest = raw.slice(i + 1);
      const match = rest.match(/^(\s+)(\d+[.)]\s+)/);
      if (match) {
        result += ch + '\n';
        i += match[1].length;
        continue;
      }
    }

    result += ch;
  }

  return result;
}

/**
 * Tách nội dung Action thành câu dẫn (tùy chọn) + danh sách từng bước đánh số (1, 2, 3...)
 * Trả về null nếu Action là đoạn văn đơn hoặc chứa khối code ``` ``` để hiển thị nguyên bản.
 */
function parseActionSteps(raw: string): ParsedActionSteps | null {
  if (!raw || raw.includes('```')) return null;

  const normalized = normalizeInlineNumberedSteps(raw);
  const lines = normalized
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  const listMarker = /^(?:\d+[.)]|[-*•])\s+(.*)$/;
  const firstListIdx = lines.findIndex((line) => listMarker.test(line));
  if (firstListIdx < 0) return null;

  const intro = lines.slice(0, firstListIdx).join(' ').trim();
  const steps: string[] = [];

  for (let i = firstListIdx; i < lines.length; i++) {
    const match = lines[i].match(listMarker);
    if (match) {
      const body = match[1].trim();
      if (body) {
        steps.push(body);
      }
    } else if (steps.length > 0) {
      steps[steps.length - 1] = `${steps[steps.length - 1]}\n${lines[i]}`;
    }
  }

  return steps.length >= 2 ? { intro, steps } : null;
}

export const StarRewriteCard: React.FC<StarRewriteCardProps> = ({
  data,
  isRetrying = false,
  retryStillFallback = false,
  onRetryAi,
}) => {
  const [copied, setCopied] = useState(false);

  const isFallback = Boolean(data.fallback);
  const improvedAnswer = (data.improvedAnswer || '').trim();
  const isInsufficient = Boolean(data.insufficientAnswer);
  const isStar = Boolean(data.starApplicable);

  // 4 dải S / T / A / R đồng bộ bảng màu chuẩn Báo cáo CV (slate, blue, indigo, emerald)
  const starSteps: StarStepItem[] =
    isStar && !isInsufficient
      ? [
        {
          badge: 'S',
          enTitle: 'Situation',
          viSubtitle: 'Bối cảnh',
          content: (data.situation || '').trim(),
          containerClass:
            'bg-slate-50/80 dark:bg-slate-800/50 border-slate-200 dark:border-slate-700',
          badgeClass:
            'bg-slate-200/80 dark:bg-slate-700 text-slate-800 dark:text-slate-200',
        },
        {
          badge: 'T',
          enTitle: 'Task',
          viSubtitle: 'Nhiệm vụ',
          content: (data.task || '').trim(),
          containerClass:
            'bg-indigo-50/40 dark:bg-indigo-950/25 border-indigo-200/80 dark:border-indigo-800/70',
          badgeClass:
            'bg-indigo-100 dark:bg-indigo-900/70 text-indigo-700 dark:text-indigo-200',
        },
        {
          badge: 'A',
          enTitle: 'Action',
          viSubtitle: 'Các bước thực hiện',
          content: (data.action || '').trim(),
          containerClass:
            'bg-blue-50/40 dark:bg-blue-950/30 border-blue-200/80 dark:border-blue-800/70',
          badgeClass: 'bg-blue-600 text-white',
        },
        {
          badge: 'R',
          enTitle: 'Result',
          viSubtitle: 'Kết quả',
          content: (data.result || '').trim(),
          containerClass:
            'bg-emerald-50/40 dark:bg-emerald-950/25 border-emerald-200/80 dark:border-emerald-800/60',
          badgeClass:
            'bg-emerald-100 dark:bg-emerald-900/65 text-emerald-700 dark:text-emerald-300',
        },
      ]
      : [];

  const hasAnyStarContent = starSteps.some((step) => step.content.length > 0);
  const showStarMatrix = starSteps.length > 0 && hasAnyStarContent;

  const cleanList = (items?: string[]) =>
    (items || []).map((item) => (item || '').trim()).filter((item) => item.length > 0);
  const improvements = cleanList(data.keyImprovements);
  const missingDetails = cleanList(data.missingDetails);

  let title = isStar ? 'Phiên bản nâng cấp theo chuẩn STAR' : 'Gợi ý cải thiện câu trả lời';
  if (isInsufficient) {
    title = 'Chưa đủ nội dung để viết lại';
  } else if (isFallback && isStar) {
    title = 'Gợi ý khung trả lời STAR';
  }

  const copyPayload =
    improvedAnswer ||
    starSteps
      .filter((step) => step.content)
      .map((step) => `${step.enTitle} (${step.viSubtitle}): ${step.content}`)
      .join('\n\n');

  const handleCopy = async () => {
    if (!copyPayload) return;
    try {
      await navigator.clipboard.writeText(copyPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="p-4 sm:p-5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
      {/* 1. Header */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-1.5 h-4 rounded-full bg-blue-600 dark:bg-blue-500 shrink-0"
            />
            <h4 className="font-bold text-base text-slate-900 dark:text-white tracking-tight">
              {title}
            </h4>
            {isFallback && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                Mặc định hệ thống
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {isFallback && onRetryAi && (
              <button
                type="button"
                onClick={onRetryAi}
                disabled={isRetrying}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100/80 dark:bg-amber-950/50 text-amber-700 dark:text-amber-200 border border-amber-200 dark:border-amber-800 text-xs font-bold transition-transform active:scale-[0.96] disabled:opacity-60 cursor-pointer"
              >
                {isRetrying ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RotateCcw className="w-3.5 h-3.5" />
                )}
                <span>Thử lại với AI</span>
              </button>
            )}

            {copyPayload && (
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 border border-slate-300/90 dark:border-slate-700 text-xs font-bold transition-transform active:scale-[0.96] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {isFallback && (
          <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 px-3.5 py-2.5 text-xs sm:text-[13px] font-medium text-amber-800 dark:text-amber-200">
            <span role="status">
              {retryStillFallback
                ? 'Đã thử lại nhưng vẫn chưa gọi được API AI. Đây là gợi ý có sẵn của hệ thống, vui lòng thử lại sau.'
                : 'Không gọi được API AI, đây là gợi ý có sẵn của hệ thống.'}
            </span>
          </div>
        )}
      </div>

      {isInsufficient && (
        <p className="text-sm sm:text-[15px] font-normal text-slate-700 dark:text-slate-200 leading-relaxed">
          Câu trả lời đang trống, đã bỏ qua hoặc quá ngắn. AI không viết thay để tránh bịa trải nghiệm
          bạn chưa kể. Hãy luyện lại câu này rồi xem gợi ý.
        </p>
      )}

      {data.removedUnverifiedNumbers && (
        <div className="rounded-xl bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/70 px-3.5 py-2.5 text-xs sm:text-[13px] font-medium text-amber-800 dark:text-amber-200">
          <span>Đã lược bỏ câu chứa số liệu không có trong câu trả lời gốc của bạn.</span>
        </div>
      )}

      {/* 2. Khung câu trả lời hoàn chỉnh */}
      {(showStarMatrix || improvedAnswer) && (
        <div className="space-y-3">
          <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {isFallback && isStar ? 'Khung trả lời theo STAR' : 'Câu trả lời hoàn chỉnh'}
          </div>

          {showStarMatrix ? (
            <div className="space-y-2.5">
              {starSteps.map((step) => {
                const isAction = step.badge === 'A';
                const parsedAction =
                  isAction && step.content ? parseActionSteps(step.content) : null;

                return (
                  <div
                    key={step.badge}
                    className={`rounded-xl border p-4 ${step.containerClass}`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-4">
                      {/* Cột trái: Huy hiệu chữ cái + Tên bước song ngữ */}
                      <div className="flex items-center sm:items-start gap-2.5 sm:w-40 md:w-44 shrink-0">
                        <span
                          className={`w-8 h-8 rounded-lg font-bold text-sm flex items-center justify-center shrink-0 ${step.badgeClass}`}
                        >
                          {step.badge}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 dark:text-white leading-tight">
                            {step.enTitle}
                          </div>
                          <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                            {step.viSubtitle}
                          </div>
                        </div>
                      </div>

                      {/* Cột phải: Nội dung chi tiết */}
                      <div className="flex-1 min-w-0">
                        {!step.content ? (
                          <p className="text-sm italic text-slate-500 dark:text-slate-400 sm:pt-0.5">
                            Câu trả lời của bạn chưa nêu phần này.
                          </p>
                        ) : parsedAction ? (
                          <div className="space-y-2">
                            {parsedAction.intro && (
                              <div className="text-sm sm:text-[15px] font-semibold text-slate-900 dark:text-white leading-relaxed">
                                <FormattedInterviewContent content={parsedAction.intro} />
                              </div>
                            )}
                            <ol className="space-y-2">
                              {parsedAction.steps.map((actionStep, sIdx) => (
                                <li
                                  key={sIdx}
                                  className="flex items-start gap-2.5 rounded-xl bg-white dark:bg-slate-900/85 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5"
                                >
                                  <span className="w-5 h-5 rounded-full bg-blue-50 dark:bg-blue-900/80 text-blue-700 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                                    {sIdx + 1}
                                  </span>
                                  <div className="flex-1 min-w-0 text-sm sm:text-[15px] font-normal text-slate-800 dark:text-slate-200 leading-relaxed">
                                    <FormattedInterviewContent content={actionStep} />
                                  </div>
                                </li>
                              ))}
                            </ol>
                          </div>
                        ) : (
                          <div className="text-sm sm:text-[15px] font-normal text-slate-800 dark:text-slate-200 leading-relaxed">
                            <FormattedInterviewContent content={step.content} />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-4 sm:p-5 rounded-xl bg-blue-50/40 dark:bg-slate-800/60 border border-blue-200/80 dark:border-slate-700 text-sm sm:text-[15px] font-normal text-slate-800 dark:text-slate-200 leading-relaxed">
              <FormattedInterviewContent content={improvedAnswer} />
            </div>
          )}
        </div>
      )}

      {/* 3 & 4. Ô Điểm đã cải thiện & Ô Nên bổ sung (nếu bạn thực sự có) */}
      {(improvements.length > 0 || missingDetails.length > 0) && (
        <div
          className={`grid grid-cols-1 gap-3.5 ${
            improvements.length > 0 && missingDetails.length > 0 ? 'lg:grid-cols-2' : ''
          }`}
        >
          {improvements.length > 0 && (
            <div className="rounded-xl bg-emerald-50/40 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-900/55 p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-3.5 rounded-full bg-emerald-600 shrink-0"
                />
                <h5 className="text-xs font-bold text-emerald-800 dark:text-emerald-300 uppercase tracking-wider">
                  {isFallback || isInsufficient ? 'Gợi ý cải thiện' : 'Điểm đã cải thiện'}
                </h5>
              </div>
              <ul className="space-y-2">
                {improvements.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm sm:text-[15px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0 mt-2"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {missingDetails.length > 0 && (
            <div className="rounded-xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/50 p-4 space-y-2.5">
              <div className="flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="w-1.5 h-3.5 rounded-full bg-amber-500 shrink-0"
                />
                <h5 className="text-xs font-bold text-amber-800 dark:text-amber-300 uppercase tracking-wider">
                  Nên bổ sung (nếu bạn thực sự có)
                </h5>
              </div>
              <ul className="space-y-2">
                {missingDetails.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm sm:text-[15px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed"
                  >
                    <span
                      aria-hidden="true"
                      className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-2"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
