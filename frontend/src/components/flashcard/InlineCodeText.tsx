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
    parts.push(
      <strong key={`${match.index}-${match[0]}`}>
        {match[1] ?? match[2]}
      </strong>,
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex === 0) return <>{text}</>;
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return <>{parts}</>;
};