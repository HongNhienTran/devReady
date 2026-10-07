import React from 'react';

interface FormattedInterviewContentProps {
  content: string;
  className?: string;
  defaultCodeLang?: string;
}

export const FormattedInterviewContent: React.FC<FormattedInterviewContentProps> = ({
  content,
  className = '',
}) => {
  if (!content) return null;

  // Tách các khối code dạng ```lang ... ```
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className={`space-y-2.5 ${className}`}>
      {parts.map((part, i) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          const lines = part.slice(3, -3).trim().split('\n');
          const firstLine = lines[0]?.trim() || '';
          const hasLang = /^[a-zA-Z0-9#+_-]+$/.test(firstLine);
          const lang = hasLang ? firstLine : '';
          const code = hasLang ? lines.slice(1).join('\n') : lines.join('\n');

          return (
            <div
              key={i}
              className="my-3 rounded-xl overflow-hidden border border-slate-700/80 bg-slate-900 text-slate-100 text-xs font-mono shadow-sm"
            >
              <div className="bg-slate-800/90 px-3.5 py-1.5 text-[11px] font-semibold text-slate-300 border-b border-slate-700/60 uppercase tracking-wider flex items-center justify-between">
                <span>{lang || 'CODE'}</span>
                <span className="text-[10px] text-slate-400">Code Snippet</span>
              </div>
              <pre className="p-3.5 overflow-x-auto leading-relaxed text-emerald-300 dark:text-emerald-300">
                <code>{code}</code>
              </pre>
            </div>
          );
        }

        return (
          <p key={i} className="whitespace-pre-wrap leading-relaxed">
            {part}
          </p>
        );
      })}
    </div>
  );
};
