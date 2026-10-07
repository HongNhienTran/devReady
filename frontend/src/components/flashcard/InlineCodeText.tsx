import React from 'react';

interface InlineCodeTextProps {
  text: string;
}

const INLINE_MARKUP_PATTERN = /`([^`]+)`|\*\*([^*]+)\*\*/g;

export const InlineCodeText: React.FC<InlineCodeTextProps> = ({ text }) => {
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = INLINE_MARKUP_PATTERN.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    if (match[1] !== undefined) {
      parts.push(
        <span
          key={`${match.index}-${match[0]}`}
          className="rounded-md border border-blue-100 bg-blue-50 px-1.5 py-0.5 font-mono text-[0.92em] text-blue-700 dark:border-blue-900/60 dark:bg-blue-950/50 dark:text-blue-300"
        >
          {match[1]}
        </span>,
      );
    } else {
      parts.push(
        <strong key={`${match.index}-${match[0]}`} className="font-bold">
          {match[2]}
        </strong>,
      );
    }
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex === 0) return <>{text}</>;
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return <>{parts}</>;
};