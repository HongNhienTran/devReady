import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';

interface FormattedInterviewContentProps {
  content: string;
  className?: string;
  defaultCodeLang?: string;
  codeCaption?: string;
}

const CODE_KEYWORDS = new Set([
  'async',
  'await',
  'function',
  'return',
  'const',
  'let',
  'var',
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'try',
  'catch',
  'finally',
  'throw',
  'new',
  'class',
  'extends',
  'implements',
  'interface',
  'type',
  'enum',
  'import',
  'from',
  'export',
  'default',
  'public',
  'private',
  'protected',
  'static',
  'final',
  'abstract',
  'void',
  'int',
  'long',
  'double',
  'float',
  'boolean',
  'char',
  'true',
  'false',
  'null',
  'undefined',
  'this',
  'super',
  'typeof',
  'instanceof',
  'in',
  'of',
  'def',
  'elif',
  'lambda',
  'yield',
  'None',
  'True',
  'False',
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'LEFT',
  'RIGHT',
  'INNER',
  'ON',
  'GROUP',
  'BY',
  'ORDER',
  'HAVING',
  'LIMIT',
  'INSERT',
  'INTO',
  'VALUES',
  'UPDATE',
  'SET',
  'DELETE',
  'AND',
  'OR',
  'NOT',
  'AS',
  'DISTINCT',
]);

/**
 * Tô màu cú pháp nhẹ, an toàn (không dùng innerHTML) cho từng dòng code
 */
function renderHighlightedCodeLine(line: string): React.ReactNode {
  if (!line) return ' ';

  const nodes: React.ReactNode[] = [];
  let i = 0;
  const len = line.length;

  while (i < len) {
    // 1. Line comment: // ... hoặc -- ...
    if (
      (line[i] === '/' && line[i + 1] === '/') ||
      (line[i] === '-' && line[i + 1] === '-')
    ) {
      nodes.push(
        <span key={i} className="italic text-[#596579] dark:text-slate-400">
          {line.slice(i)}
        </span>
      );
      break;
    }

    // 2. Block comment trên cùng dòng: /* ... */
    if (line[i] === '/' && line[i + 1] === '*') {
      const endComment = line.indexOf('*/', i + 2);
      const sliceEnd = endComment !== -1 ? endComment + 2 : len;
      nodes.push(
        <span key={i} className="italic text-[#596579] dark:text-slate-400">
          {line.slice(i, sliceEnd)}
        </span>
      );
      i = sliceEnd;
      continue;
    }

    // 3. Chuỗi ký tự: "...", '...', `...`
    const ch = line[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      let j = i + 1;
      while (j < len) {
        if (line[j] === '\\') {
          j += 2;
          continue;
        }
        if (line[j] === ch) {
          j++;
          break;
        }
        j++;
      }
      nodes.push(
        <span key={i} className="text-[#315C46] dark:text-emerald-300">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // 4. Từ khóa / Tên hàm / Định danh
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[A-Za-z0-9_$]/.test(line[j])) {
        j++;
      }
      const word = line.slice(i, j);
      if (CODE_KEYWORDS.has(word)) {
        nodes.push(
          <span key={i} className="font-semibold text-[#245B85] dark:text-blue-400">
            {word}
          </span>
        );
      } else if (line[j] === '(') {
        nodes.push(
          <span key={i} className="text-[#111827] dark:text-slate-100">
            {word}
          </span>
        );
      } else {
        nodes.push(word);
      }
      i = j;
      continue;
    }

    // 5. Số (Number literals)
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[0-9._xXa-fA-Fn]/.test(line[j])) {
        j++;
      }
      nodes.push(
        <span key={i} className="font-medium text-[#315C46] dark:text-emerald-400">
          {line.slice(i, j)}
        </span>
      );
      i = j;
      continue;
    }

    // 6. Ký tự thường / Toán tử / Khoảng trắng
    let j = i + 1;
    while (
      j < len &&
      !/[A-Za-z0-9_$"'`/-]/.test(line[j])
    ) {
      j++;
    }
    nodes.push(line.slice(i, j));
    i = j;
  }

  return nodes;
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
 * Block hiển thị Code theo bảng màu chuẩn của dự án
 */
const CodeBlockItem: React.FC<{ rawCodeBlock: string; defaultLang?: string; caption?: string }> = ({
  rawCodeBlock,
  defaultLang,
  caption = 'Đoạn mã mẫu',
}) => {
  const [copied, setCopied] = useState(false);

  // Parse ```lang code ```
  const match = rawCodeBlock.match(/^```([a-zA-Z0-9#+_-]*)\s*([\s\S]*?)```$/);
  let lang = (match ? match[1] : '').trim().toUpperCase();
  const codeBody = match ? match[2] : rawCodeBlock.slice(3, -3);

  // Nếu chưa có lang, đoán theo nội dung
  if (!lang) {
    if (codeBody.includes('import React') || (codeBody.includes('function') && codeBody.includes('<'))) {
      lang = 'JSX / REACT';
    } else if (codeBody.includes('public class') || codeBody.includes('System.out')) {
      lang = 'JAVA';
    } else if (codeBody.includes('SELECT') && codeBody.includes('FROM')) {
      lang = 'SQL';
    } else {
      lang = defaultLang?.toUpperCase() || 'CODE';
    }
  }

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
    <div className="my-3 rounded-2xl overflow-hidden border-[1.5px] border-[#64748B] dark:border-slate-700 bg-[#E5E7EB] dark:bg-[#0d131f] text-[#111827] dark:text-slate-100">
      {/* Header (#374151) */}
      <div className="bg-[#374151] dark:bg-[#151e30] px-4 py-2.5 border-b border-[#64748B] dark:border-slate-800 flex items-center justify-between gap-3 select-none">
        {/* Left: Language Badge (#4B5563) + Divider (#64748B) + Header Text (#E5E7EB) */}
        <div className="flex items-center gap-3 min-w-0">
          <span className="px-3 py-1 rounded-lg bg-[#4B5563] text-[#E5E7EB] border border-[#64748B]/70 text-xs font-bold tracking-wide uppercase shrink-0">
            {lang}
          </span>
          <span aria-hidden="true" className="h-4 w-px bg-[#64748B] dark:bg-slate-700 shrink-0 hidden sm:block" />
          <span className="text-xs sm:text-[13px] font-medium text-[#E5E7EB] dark:text-slate-300 truncate hidden sm:inline">
            {caption}
          </span>
        </div>

        {/* Right: Copy Button */}
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold text-[#E5E7EB] hover:text-white bg-[#4B5563] hover:bg-[#556170] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#64748B] dark:border-slate-700 transition cursor-pointer shrink-0"
          title="Sao chép đoạn mã"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-300" />
              <span className="text-emerald-300">Đã chép!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5 text-[#E5E7EB]" />
              <span>Sao chép</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body (#E5E7EB) */}
      <div className="bg-[#E5E7EB] dark:bg-[#0d131f] p-4 sm:px-5 sm:py-4 overflow-x-auto custom-scrollbar font-mono text-xs sm:text-[13.5px] leading-5">
        <table className="border-collapse w-full">
          <tbody>
            {codeLines.map((line, lineIdx) => (
              <tr key={lineIdx} className="hover:bg-[#DCE0E6] dark:hover:bg-slate-800/30 transition-colors">
                <td className="pr-4 pl-1 text-right select-none text-[#596579] dark:text-slate-500 text-xs w-8 align-top tabular-nums">
                  {lineIdx + 1}
                </td>
                <td className="pl-4 border-l border-[#64748B]/45 dark:border-slate-800 text-[#111827] dark:text-slate-100 whitespace-pre-wrap [overflow-wrap:anywhere]">
                  <code>{renderHighlightedCodeLine(line)}</code>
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
