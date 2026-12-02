import React, { useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  RotateCcw,
} from 'lucide-react';
import { StarRewriteData } from '@/types';
import { FormattedInterviewContent } from '../FormattedInterviewContent';

interface StarRewriteCardProps {
  data: StarRewriteData;
  isRetrying?: boolean;
  retryStillFallback?: boolean;
  onRetryAi?: () => void;
}

interface StarStepItem {
  badge: 'S' | 'T' | 'A' | 'R';
  label: string;
  content: string;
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

  // Câu STAR luôn hiện đủ bốn bước để ứng viên thấy phần nào mình chưa kể
  const starSteps: StarStepItem[] =
    isStar && !isInsufficient
      ? [
          { badge: 'S', label: 'Situation · Bối cảnh', content: (data.situation || '').trim() },
          { badge: 'T', label: 'Task · Nhiệm vụ', content: (data.task || '').trim() },
          { badge: 'A', label: 'Action · Hành động', content: (data.action || '').trim() },
          { badge: 'R', label: 'Result · Kết quả', content: (data.result || '').trim() },
        ]
      : [];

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
      .map((step) => `${step.label}: ${step.content}`)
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
    <div className="p-4 sm:p-5 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/25 border border-indigo-200/90 dark:border-indigo-800/60 space-y-4">
      {/* 1. Header */}
      <div className="space-y-2.5 pb-3 border-b border-indigo-200/70 dark:border-indigo-800/60">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <h4 className="font-extrabold text-xs sm:text-[13px] text-indigo-950 dark:text-indigo-200 uppercase tracking-wider">
              {title}
            </h4>
            {isFallback && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-bold bg-amber-100/90 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border border-amber-300/85 dark:border-amber-800">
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 dark:bg-amber-950/50 dark:hover:bg-amber-900/50 text-amber-900 dark:text-amber-200 border border-amber-300/90 dark:border-amber-800 text-xs font-bold transition-transform active:scale-[0.96] disabled:opacity-60 cursor-pointer"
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
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-indigo-50 dark:bg-slate-900 dark:hover:bg-slate-800 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-xs font-bold transition-transform active:scale-[0.96] cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300">Đã sao chép</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Sao chép</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {isFallback && (
          <div className="flex items-start gap-2 rounded-lg bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/70 px-3 py-2 text-xs sm:text-[13px] font-medium text-amber-900 dark:text-amber-200">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span role="status">
              {retryStillFallback
                ? 'Đã thử lại nhưng vẫn chưa gọi được API AI. Đây là gợi ý có sẵn của hệ thống, vui lòng thử lại sau.'
                : 'Không gọi được API AI, đây là gợi ý có sẵn của hệ thống.'}
            </span>
          </div>
        )}
      </div>

      {isInsufficient && (
        <p className="text-sm sm:text-[15px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
          Câu trả lời đang trống, đã bỏ qua hoặc quá ngắn. AI không viết thay để tránh bịa trải nghiệm
          bạn chưa kể. Hãy luyện lại câu này rồi xem gợi ý.
        </p>
      )}

      {data.removedUnverifiedNumbers && (
        <div className="flex items-start gap-2 rounded-lg bg-amber-50/90 dark:bg-amber-950/40 border border-amber-200/90 dark:border-amber-800/70 px-3 py-2 text-xs sm:text-[13px] font-medium text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <span>Đã lược bỏ câu chứa số liệu không có trong câu trả lời gốc của bạn.</span>
        </div>
      )}

      {/* 2. Câu trả lời hoàn chỉnh */}
      {improvedAnswer && (
        <div className="space-y-2">
          <h5 className="text-xs sm:text-[13px] font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">
            Câu trả lời hoàn chỉnh
          </h5>
          <div className="p-4 sm:p-5 rounded-lg bg-white dark:bg-slate-900 border border-indigo-100/95 dark:border-indigo-900/60 shadow-sm text-[15px] sm:text-base font-medium text-slate-900 dark:text-slate-100 leading-relaxed">
            <FormattedInterviewContent content={improvedAnswer} />
          </div>
        </div>
      )}

      {/* 3. Phân tích theo STAR (Timeline dọc) */}
      {starSteps.length > 0 && (
        <div className="space-y-2.5">
          <h5 className="text-xs sm:text-[13px] font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">
            Phân tích theo STAR
          </h5>
          <ol className="space-y-0">
            {starSteps.map((step, idx) => {
              const isLast = idx === starSteps.length - 1;
              const isAction = step.badge === 'A';
              return (
                <li key={step.badge} className="relative flex gap-3 sm:gap-3.5">
                  {/* Cột huy hiệu tròn + đường nối dọc */}
                  <div className="flex flex-col items-center shrink-0">
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-indigo-600 dark:bg-indigo-500 text-white text-xs sm:text-[13px] font-bold flex items-center justify-center shadow-sm">
                      {step.badge}
                    </span>
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="w-0.5 flex-1 my-1.5 bg-indigo-200 dark:bg-indigo-800/80 rounded-full min-h-[16px]"
                      />
                    )}
                  </div>

                  {/* Nội dung từng bước */}
                  <div className={`flex-1 min-w-0 ${isLast ? 'pb-0' : 'pb-3'}`}>
                    <div
                      className={`p-3.5 sm:p-4 rounded-lg bg-white/95 dark:bg-slate-900/85 space-y-1.5 border ${
                        isAction
                          ? 'border-indigo-400 dark:border-indigo-500 ring-2 ring-indigo-500/15 shadow-sm'
                          : 'border-indigo-100/95 dark:border-indigo-900/60'
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-2 text-xs sm:text-[13px] font-bold text-indigo-800 dark:text-indigo-300">
                        <span>{step.label}</span>
                        {isAction && (
                          <span className="px-2 py-0.5 rounded-md text-[11px] bg-indigo-600 text-white">
                            Trọng tâm
                          </span>
                        )}
                      </div>
                      {step.content ? (
                        <div
                          className={`font-medium text-slate-800 dark:text-slate-200 leading-relaxed ${
                            isAction ? 'text-[15px] sm:text-base' : 'text-sm sm:text-[15px]'
                          }`}
                        >
                          <FormattedInterviewContent content={step.content} />
                        </div>
                      ) : (
                        <p className="text-sm italic text-slate-500 dark:text-slate-400">
                          Câu trả lời của bạn chưa nêu phần này.
                        </p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      )}

      {/* 4. Điểm đã cải thiện / Gợi ý cải thiện */}
      {improvements.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs sm:text-[13px] font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">
            {isFallback || isInsufficient ? 'Gợi ý cải thiện' : 'Điểm đã cải thiện'}
          </h5>
          <ul className="p-3.5 sm:p-4 rounded-lg bg-white/95 dark:bg-slate-900/85 border border-indigo-100/95 dark:border-indigo-900/60 space-y-2">
            {improvements.map((item, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm sm:text-[15px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed"
              >
                <CheckCircle2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* 5. Thông tin còn thiếu */}
      {missingDetails.length > 0 && (
        <div className="space-y-2">
          <h5 className="text-xs sm:text-[13px] font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider">
            Nên bổ sung (nếu bạn thực sự có)
          </h5>
          <ul className="list-disc pl-5 space-y-1.5 text-sm sm:text-[15px] font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
            {missingDetails.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
