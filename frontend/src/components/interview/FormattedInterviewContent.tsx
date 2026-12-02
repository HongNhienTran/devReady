import React, { useState } from 'react';
import { Copy, Check, Code } from 'lucide-react';

interface FormattedInterviewContentProps {
  content: string;
  className?: string;
  defaultCodeLang?: string;
  codeCaption?: string;
}

/**
 * Tự động định dạng code nếu code bị nén trên 1 dòng
 */
function beautifyCodeSnippet(src: string): string {
  if (!src) return '';
  const trimmed = src.trim();

  // Giữ nguyên cấu trúc gốc nếu code đã xuống dòng hoặc là câu lệnh ngắn
  if (trimmed.includes('\n') || trimmed.length <= 80) {
    return trimmed;
  }

  // Tự động ngắt dòng và thụt lề cho code 1 dòng (JSX / JS / Java / C#)
  const formatted: string[] = [];
  let indent = 0;
  let inString: string | null = null;
  let isEscaped = false;

  for (let i = 0; i < trimmed.length; i++) {
    const char = trimmed[i];

    if (inString) {
      formatted.push(char);
      if (char === '\\' && !isEscaped) {
        isEscaped = true;
      } else {
        if (char === inString && !isEscaped) {
          inString = null;
        }
        isEscaped = false;
      }
      continue;
    }

    if (char === '"' || char === "'" || char === '`') {
      inString = char;
      formatted.push(char);
      continue;
    }

    if (char === '{') {
      formatted.push(' {\n');
      indent++;
      formatted.push('  '.repeat(indent));
      // Bỏ qua các khoảng trắng liền sau
      while (i + 1 < trimmed.length && trimmed[i + 1] === ' ') {
        i++;
      }
      continue;
    }

    if (char === '}') {
      indent = Math.max(0, indent - 1);
      formatted.push('\n' + '  '.repeat(indent) + '}\n' + '  '.repeat(indent));
      while (i + 1 < trimmed.length && trimmed[i + 1] === ' ') {
        i++;
      }
      continue;
    }

    if (char === ';') {
      formatted.push(';\n' + '  '.repeat(indent));
      while (i + 1 < trimmed.length && trimmed[i + 1] === ' ') {
        i++;
      }
      continue;
    }

    formatted.push(char);
  }

  // Làm sạch các dòng trống liên tiếp
  return formatted
    .join('')
    .split('\n')
    .map((line) => line.trimEnd())
    .filter((line, idx, arr) => line.trim().length > 0 || (idx > 0 && arr[idx - 1].trim().length > 0))
    .join('\n');
}

/**
 * Xử lý văn bản thường có chứa inline code `...` hoặc **in đậm**
 */
const InlineTextRenderer: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;

  // Tách theo inline code `code` hoặc markdown bold **bold**
  const segments = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);

  return (
    <span>
      {segments.map((seg, idx) => {
        if (seg.startsWith('`') && seg.endsWith('`') && seg.length > 2) {
          const codeVal = seg.slice(1, -1);
          return (
            <code
              key={idx}
              className="px-1.5 py-0.5 mx-0.5 rounded-md bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-blue-300 font-mono text-xs font-semibold border border-blue-200/80 dark:border-slate-700"
            >
              {codeVal}
            </code>
          );
        }
        if (seg.startsWith('**') && seg.endsWith('**') && seg.length > 4) {
          const boldVal = seg.slice(2, -2);
          return (
            <strong key={idx} className="font-bold text-slate-950 dark:text-white">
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
 * Block hiển thị Code Tab chuyên nghiệp
 */
const CodeBlockItem: React.FC<{ rawCodeBlock: string; defaultLang?: string; caption?: string }> = ({
  rawCodeBlock,
  defaultLang,
  caption = 'Đoạn mã câu hỏi',
}) => {
  const [copied, setCopied] = useState(false);

  // Parse ```lang code ```
  const match = rawCodeBlock.match(/^```([a-zA-Z0-9#+_-]*)\s*([\s\S]*?)```$/);
  let lang = (match ? match[1] : '').trim().toUpperCase();
  let codeBody = match ? match[2] : rawCodeBlock.slice(3, -3);

  // Nếu chưa có lang, đoán theo nội dung
  if (!lang) {
    if (codeBody.includes('import React') || codeBody.includes('function') && codeBody.includes('<')) {
      lang = 'JSX / REACT';
    } else if (codeBody.includes('public class') || codeBody.includes('System.out')) {
      lang = 'JAVA';
    } else if (codeBody.includes('SELECT') && codeBody.includes('FROM')) {
      lang = 'SQL';
    } else {
      lang = defaultLang?.toUpperCase() || 'CODE';
    }
  }

  // Tự động format code nếu bị nén 1 dòng
  const formattedCode = beautifyCodeSnippet(codeBody);
  const codeLines = formattedCode.split('\n');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formattedCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="my-3.5 rounded-2xl overflow-hidden border border-slate-800/90 bg-[#0d131f] text-slate-100 shadow-xl shadow-slate-950/20">
      {/* Tab bar header */}
      <div className="bg-[#151e30] px-4 py-2 border-b border-slate-800/80 flex items-center justify-between gap-3 select-none">
        {/* Left: Window dots & Tab Tag */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="h-4 w-[1px] bg-slate-700/60" />
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-blue-500/15 border border-blue-400/30 text-blue-300 text-[11px] font-bold font-mono">
            <Code className="w-3.5 h-3.5 text-blue-400" />
            <span>{lang}</span>
          </div>
          <span className="text-[11px] font-medium text-slate-400 hidden sm:inline">
            {caption}
          </span>
        </div>

        {/* Right: Copy Button */}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/60 hover:bg-slate-700/70 border border-slate-700/60 transition cursor-pointer"
          title="Sao chép đoạn mã"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-[11px] text-emerald-400">Đã chép!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-[11px]">Sao chép</span>
            </>
          )}
        </button>
      </div>

      {/* Code Editor body with line numbers */}
      <div className="p-4 overflow-x-auto custom-scrollbar font-mono text-xs sm:text-[13px] leading-relaxed">
        <table className="border-collapse w-full">
          <tbody>
            {codeLines.map((line, lineIdx) => (
              <tr key={lineIdx} className="hover:bg-slate-800/30 transition-colors">
                <td className="pr-4 pl-1 py-0.5 text-right select-none text-slate-500/70 text-[11px] w-8 align-top">
                  {lineIdx + 1}
                </td>
                <td className="py-0.5 pl-3 border-l border-slate-800 text-slate-100 whitespace-pre">
                  <code>{line || ' '}</code>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const FormattedInterviewContent: React.FC<FormattedInterviewContentProps> = ({
  content,
  className = '',
  defaultCodeLang,
  codeCaption,
}) => {
  if (!content) return null;

  // Tách các khối code dạng ```lang ... ```
  const parts = content.split(/(```[a-zA-Z0-9#+_-]*[\s\S]*?```)/g);

  return (
    <div className={`space-y-2 ${className}`}>
      {parts.map((part, i) => {
        if (part.startsWith('```') && part.endsWith('```')) {
          return (
            <CodeBlockItem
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
