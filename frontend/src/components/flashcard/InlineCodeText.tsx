import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface InlineCodeTextProps {
  text: string;
  className?: string;
}

// Regex tách chuỗi thành các khối code dạng ```[lang]\n[code]``` và phần văn bản thường
const CODE_BLOCK_SPLIT_REGEX = /(```[\s\S]*?```)/g;
// Regex nhận diện cú pháp inline: `inline code`, **in đậm**, *in nghiêng*, <u>gạch chân</u>
const INLINE_MARKUP_PATTERN = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|<u>(.*?)<\/u>/g;

export const InlineCodeText: React.FC<InlineCodeTextProps> = ({ text, className = '' }) => {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const copiedTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCopiedTimeout = () => {
    if (copiedTimeoutRef.current !== null) {
      clearTimeout(copiedTimeoutRef.current);
      copiedTimeoutRef.current = null;
    }
  };

  // Khi nội dung (thẻ) thay đổi, xoá trạng thái "Đã chép" cũ để không hiện nhầm sang thẻ khác
  useEffect(() => {
    clearCopiedTimeout();
    setCopiedIndex(null);
  }, [text]);

  useEffect(() => clearCopiedTimeout, []);

  if (!text) return null;

  const handleCopy = async (code: string, index: number) => {
    try {
      await navigator.clipboard.writeText(code);
      clearCopiedTimeout();
      setCopiedIndex(index);
      copiedTimeoutRef.current = setTimeout(() => {
        copiedTimeoutRef.current = null;
        setCopiedIndex(null);
      }, 2000);
    } catch {
      // ignore
    }
  };

  const renderInlineSegment = (segmentText: string, keyPrefix: string | number) => {
    const parts: React.ReactNode[] = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    INLINE_MARKUP_PATTERN.lastIndex = 0;

    while ((match = INLINE_MARKUP_PATTERN.exec(segmentText)) !== null) {
      if (match.index > lastIndex) {
        parts.push(segmentText.slice(lastIndex, match.index));
      }
      if (match[1] !== undefined) {
        parts.push(
          <code
            key={`${keyPrefix}-code-${match.index}`}
            className="rounded border border-blue-100 bg-blue-50 px-1 py-0.5 font-mono text-[0.85em] font-semibold text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300"
          >
            {match[1]}
          </code>,
        );
      } else if (match[2] !== undefined) {
        parts.push(
          <strong key={`${keyPrefix}-bold-${match.index}`} className="font-bold">
            {match[2]}
          </strong>,
        );
      } else if (match[3] !== undefined) {
        parts.push(
          <em key={`${keyPrefix}-italic-${match.index}`} className="italic">
            {match[3]}
          </em>,
        );
      } else if (match[4] !== undefined) {
        parts.push(
          <u key={`${keyPrefix}-underline-${match.index}`} className="underline underline-offset-2">
            {match[4]}
          </u>,
        );
      }
      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < segmentText.length) {
      parts.push(segmentText.slice(lastIndex));
    }

    return parts;
  };

  // Nếu văn bản hoàn toàn không có khối code (```)
  if (!text.includes('```')) {
    const inlineNodes = renderInlineSegment(text, 'inline-only');
    if (text.includes('\n')) {
      return <span className={`whitespace-pre-wrap ${className}`}>{inlineNodes}</span>;
    }
    return <span className={className}>{inlineNodes}</span>;
  }

  // Nếu có khối code dạng ```...```
  const segments = text.split(CODE_BLOCK_SPLIT_REGEX);

  return (
    <span className={`block w-full text-inherit ${className}`}>
      {segments.map((segment, segIdx) => {
        if (!segment) return null;

        // Xử lý khối code ```lang ... ```
        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3);
          const newlineIndex = inner.indexOf('\n');
          let lang = '';
          let code = inner;

          if (newlineIndex !== -1) {
            const possibleLang = inner.slice(0, newlineIndex).trim();
            if (/^[a-zA-Z0-9#+_-]+$/.test(possibleLang)) {
              lang = possibleLang;
              code = inner.slice(newlineIndex + 1);
            }
          }

          // Chuẩn hóa dòng, loại bỏ xuống dòng dư ở đầu và cuối nhưng giữ nguyên thụt lề
          const formattedCode = code.replace(/\r\n/g, '\n').replace(/^\n+|\n+$/g, '');

          return (
            <span
              key={`block-${segIdx}`}
              className="my-1.5 block w-full overflow-hidden rounded-lg border border-slate-700/80 bg-slate-900 text-left font-mono shadow-sm dark:border-slate-800 dark:bg-slate-950"
              onClick={(e) => e.stopPropagation()}
            >
              <span className="flex items-center justify-between border-b border-slate-700/60 bg-slate-800/80 px-2.5 py-1 text-[10px] font-semibold text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400"></span>
                  <span className="uppercase tracking-wider text-slate-300">
                    {lang || 'CODE'}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void handleCopy(formattedCode, segIdx);
                  }}
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[9px] text-slate-300 transition hover:bg-slate-700 hover:text-white"
                  title="Sao chép đoạn mã"
                >
                  {copiedIndex === segIdx ? (
                    <>
                      <Check size={10} className="text-emerald-400" />
                      <span className="text-emerald-400">Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy size={10} />
                      <span>Sao chép</span>
                    </>
                  )}
                </button>
              </span>
              <pre className="overflow-x-auto p-2 sm:p-2.5 text-[11px] sm:text-xs font-normal leading-relaxed text-emerald-300 dark:text-emerald-300">
                <code>{formattedCode}</code>
              </pre>
            </span>
          );
        }

        // Đoạn text thông thường giữa các block code
        return (
          <span
            key={`text-${segIdx}`}
            className="block whitespace-pre-wrap text-slate-800 dark:text-slate-100 font-medium text-xs sm:text-[13px] leading-snug"
          >
            {renderInlineSegment(segment, segIdx)}
          </span>
        );
      })}
    </span>
  );
};