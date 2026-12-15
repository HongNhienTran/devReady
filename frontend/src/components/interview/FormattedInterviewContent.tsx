import React from 'react';
import { CodeBlock, guessCodeLanguage } from '@/components/ui/CodeBlock';

interface FormattedInterviewContentProps {
  content: string;
  className?: string;
  defaultCodeLang?: string;
  codeCaption?: string;
}

/**
 * Xử lý văn bản thường có chứa inline code `...` hoặc **in đậm**
 */
const InlineTextRenderer: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;

  const segments = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return (
    <span>
      {segments.map((seg, idx) => {
        if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
          const codeVal = seg.slice(1, -1);
          return (
            <code
              key={idx}
              className="px-1.5 py-0.5 mx-0.5 rounded-md bg-[#EBF1FF] dark:bg-slate-800 text-[#104BCB] dark:text-blue-300 font-mono text-sm font-medium border border-[#D5E0EB] dark:border-slate-700"
            >
              {codeVal}
            </code>
          );
        }
        if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
          const boldVal = seg.slice(2, -2);
          return (
            <strong key={idx} className="font-semibold text-[#1E293B] dark:text-white">
              {boldVal}
            </strong>
          );
        }
        return <React.Fragment key={idx}>{seg}</React.Fragment>;
      })}
    </span>
  );
};

/**
 * Tách khối ```lang ...``` thành ngôn ngữ + thân code, đoán ngôn ngữ nếu thiếu
 */
const InterviewCodeBlock: React.FC<{ rawCodeBlock: string; defaultLang?: string; caption?: string }> = ({
  rawCodeBlock,
  defaultLang,
  caption = 'Ví dụ minh họa',
}) => {
  const match = rawCodeBlock.match(/^```([a-zA-Z0-9#+_-]*)\s*([\s\S]*?)```$/);
  const codeBody = match ? match[2] : rawCodeBlock.slice(3, -3);
  const lang = (match ? match[1] : '').trim().toUpperCase() || guessCodeLanguage(codeBody, defaultLang);

  return (
    <CodeBlock
      className="my-3"
      code={codeBody}
      language={lang}
      caption={caption}
      showLineNumbers
      showCopy
      highlight
      beautify
      maxHeightClass=""
    />
  );
};

export const FormattedInterviewContent: React.FC<FormattedInterviewContentProps> = ({
  content,
  className = '',
  defaultCodeLang,
  codeCaption,
}) => {
  if (!content) return null;

  const parts = content.split(/(```[a-zA-Z0-9#+_-]*[\s\S]*?```)/g);

  return (
    <div className={`space-y-2 ${className}`}>
      {parts.map((part, i) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          return (
            <InterviewCodeBlock
              key={i}
              rawCodeBlock={part}
              defaultLang={defaultCodeLang}
              caption={codeCaption}
            />
          );
        }

        const paragraphs = part.split('\n\n').filter((p) => p.trim().length > 0);
        if (paragraphs.length === 0) return null;

        return (
          <div key={i} className="space-y-2">
            {paragraphs.map((p, pIdx) => (
              <p key={pIdx} className="leading-relaxed whitespace-pre-line">
                <InlineTextRenderer text={p.trim()} />
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
};
