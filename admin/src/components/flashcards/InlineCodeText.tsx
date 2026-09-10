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
          className="px-2 py-1 rounded-md bg-slate-100 border border-slate-200 text-blue-600 font-mono text-[1em]"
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