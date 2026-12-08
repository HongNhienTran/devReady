import React from 'react';
import { CodeBlock } from '@/components/ui/CodeBlock';

interface InlineCodeTextProps {
  text: string;
  className?: string;
}

// Regex tách chuỗi thành các khối code dạng ```[lang]\n[code]``` và phần văn bản thường
const CODE_BLOCK_SPLIT_REGEX = /(```[\s\S]*?```)/g;
// Regex nhận diện cú pháp inline: `inline code`, **in đậm**, *in nghiêng*, <u>gạch chân</u>
const INLINE_MARKUP_PATTERN = /`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*|<u>(.*?)<\/u>/g;

export const InlineCodeText: React.FC<InlineCodeTextProps> = ({ text, className = '' }) => {
  if (!text) return null;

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

          // compact + stopPropagation: click vào khung code hoặc nút Sao chép không lật thẻ
          return (
            <CodeBlock
              key={`block-${segIdx}`}
              code={formattedCode}
              language={lang}
              compact
              stopPropagation
              highlight
              maxHeightClass=""
            />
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