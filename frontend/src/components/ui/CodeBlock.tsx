import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, Trash2, X } from 'lucide-react';

/* =====================================================================
 * Bảng màu chung: luôn nền đen ở cả light mode và dark mode
 * ===================================================================== */
const SHELL_CLASS = 'rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 text-slate-100';
const HEADER_CLASS =
  'bg-slate-900 border-b border-slate-800 px-3.5 py-2 flex flex-wrap items-center justify-between gap-2 select-none';
const LANG_BADGE_CLASS = 'font-mono text-[11px] font-bold uppercase tracking-wider text-slate-300';
const BODY_CLASS = 'bg-slate-950 font-mono font-normal text-xs sm:text-sm leading-relaxed text-slate-100';

/* =====================================================================
 * Helpers dùng chung
 * ===================================================================== */
const CODE_KEYWORDS = new Set([
  'async', 'await', 'function', 'return', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'do',
  'switch', 'case', 'break', 'continue', 'try', 'catch', 'finally', 'throw', 'new', 'class', 'extends',
  'implements', 'interface', 'type', 'enum', 'import', 'from', 'export', 'default', 'public', 'private',
  'protected', 'static', 'final', 'abstract', 'void', 'int', 'long', 'double', 'float', 'boolean', 'char',
  'true', 'false', 'null', 'undefined', 'this', 'super', 'typeof', 'instanceof', 'in', 'of', 'def', 'elif',
  'lambda', 'yield', 'None', 'True', 'False', 'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER',
  'ON', 'GROUP', 'BY', 'ORDER', 'HAVING', 'LIMIT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
  'AND', 'OR', 'NOT', 'AS', 'DISTINCT',
]);

// Màu syntax highlight chọn cho nền đen (slate-950), giống nhau ở light/dark mode
const HL = {
  comment: 'italic text-slate-500',
  string: 'text-emerald-300',
  keyword: 'font-semibold text-sky-400',
  fn: 'text-amber-200',
  number: 'text-orange-300',
};

/** Tô màu cú pháp nhẹ cho 1 dòng code, không dùng innerHTML */
export function renderHighlightedCodeLine(line: string): React.ReactNode {
  if (!line) return ' ';

  const nodes: React.ReactNode[] = [];
  let i = 0;
  const len = line.length;

  while (i < len) {
    // Line comment: // ... hoặc -- ...
    if ((line[i] === '/' && line[i + 1] === '/') || (line[i] === '-' && line[i + 1] === '-')) {
      nodes.push(
        <span key={i} className={HL.comment}>
          {line.slice(i)}
        </span>,
      );
      break;
    }

    // Block comment trên cùng dòng: /* ... */
    if (line[i] === '/' && line[i + 1] === '*') {
      const endComment = line.indexOf('*/', i + 2);
      const sliceEnd = endComment !== -1 ? endComment + 2 : len;
      nodes.push(
        <span key={i} className={HL.comment}>
          {line.slice(i, sliceEnd)}
        </span>,
      );
      i = sliceEnd;
      continue;
    }

    // Chuỗi: "...", '...', `...`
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
        <span key={i} className={HL.string}>
          {line.slice(i, j)}
        </span>,
      );
      i = j;
      continue;
    }

    // Từ khóa / tên hàm / định danh
    if (/[A-Za-z_$]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[A-Za-z0-9_$]/.test(line[j])) j++;
      const word = line.slice(i, j);
      if (CODE_KEYWORDS.has(word)) {
        nodes.push(
          <span key={i} className={HL.keyword}>
            {word}
          </span>,
        );
      } else if (line[j] === '(') {
        nodes.push(
          <span key={i} className={HL.fn}>
            {word}
          </span>,
        );
      } else {
        nodes.push(word);
      }
      i = j;
      continue;
    }

    // Số
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < len && /[0-9._xXa-fA-Fn]/.test(line[j])) j++;
      nodes.push(
        <span key={i} className={HL.number}>
          {line.slice(i, j)}
        </span>,
      );
      i = j;
      continue;
    }

    // Ký tự thường / toán tử / khoảng trắng
    let j = i + 1;
    while (j < len && !/[A-Za-z0-9_$"'`/-]/.test(line[j])) j++;
    nodes.push(line.slice(i, j));
    i = j;
  }

  return nodes;
}

/** Tự ngắt dòng và thụt lề khi code bị nén trên 1 dòng dài */
export function beautifyCodeSnippet(src: string): string {
  if (!src) return '';
  const trimmed = src.trim();

  // Giữ nguyên nếu code đã xuống dòng hoặc là câu lệnh ngắn
  if (trimmed.includes('\n') || trimmed.length <= 80) {
    return trimmed;
  }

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
        if (char === inString && !isEscaped) inString = null;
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
      while (i + 1 < trimmed.length && trimmed[i + 1] === ' ') i++;
      continue;
    }

    if (char === '}') {
      indent = Math.max(0, indent - 1);
      formatted.push('\n' + '  '.repeat(indent) + '}\n' + '  '.repeat(indent));
      while (i + 1 < trimmed.length && trimmed[i + 1] === ' ') i++;
      continue;
    }

    if (char === ';') {
      formatted.push(';\n' + '  '.repeat(indent));
      while (i + 1 < trimmed.length && trimmed[i + 1] === ' ') i++;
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

/** Đoán ngôn ngữ theo nội dung khi đoạn code không ghi rõ */
export function guessCodeLanguage(code: string, fallback?: string): string {
  if (code.includes('import React') || (code.includes('function') && code.includes('<'))) return 'JSX / REACT';
  if (code.includes('public class') || code.includes('System.out')) return 'JAVA';
  if (code.includes('SELECT') && code.includes('FROM')) return 'SQL';
  return fallback?.toUpperCase() || 'CODE';
}

/* =====================================================================
 * Vỏ khung + header dùng chung cho CodeBlock và CodeEditor
 * ===================================================================== */
interface CodeShellProps {
  header: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  compact?: boolean;
  /** Render bằng <span> để đặt được trong thẻ inline (Flashcard) */
  inline?: boolean;
  onClick?: React.MouseEventHandler<HTMLElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLElement>;
}

const CodeShell: React.FC<CodeShellProps> = ({ header, children, className = '', compact, inline, onClick, onKeyDown }) => {
  const Box = inline ? 'span' : 'div';
  return (
    <Box
      className={`block text-left ${SHELL_CLASS} ${className}`}
      onClick={onClick}
      onKeyDown={onKeyDown}
    >
      <Box className={`${HEADER_CLASS} ${compact ? '!px-2.5 !py-1' : ''}`}>{header}</Box>
      {children}
    </Box>
  );
};

const LanguageLabel: React.FC<{ language: string; compact?: boolean; inline?: boolean }> = ({ language, compact, inline }) => {
  const Inner = inline ? 'span' : 'div';
  return (
    <Inner className="flex items-center gap-1.5 min-w-0">
      <span aria-hidden="true" className={`${compact ? 'h-1.5 w-1.5' : 'h-2 w-2'} rounded-full bg-emerald-400 shrink-0`} />
      <span className={`${LANG_BADGE_CLASS} ${compact ? '!text-[10px]' : ''} truncate`}>{language || 'CODE'}</span>
    </Inner>
  );
};

/* =====================================================================
 * Nút Sao chép dùng chung: hiện "Đã chép!" trong 2 giây
 * ===================================================================== */
const CopyButton: React.FC<{
  text: string;
  compact?: boolean;
  /** Ẩn chữ, chỉ hiện icon (khung nhập code) */
  iconOnly?: boolean;
  stopPropagation?: boolean;
  disabled?: boolean;
}> = ({ text, compact, iconOnly, stopPropagation, disabled }) => {
  const [copied, setCopied] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Nội dung đổi (chuyển thẻ/câu khác) thì bỏ trạng thái "Đã chép!" cũ
  useEffect(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = null;
    setCopied(false);
  }, [text]);

  useEffect(
    () => () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    },
    [],
  );

  const handleCopy = async (e: React.MouseEvent) => {
    if (stopPropagation) e.stopPropagation();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      setCopied(true);
      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        setCopied(false);
      }, 2000);
    } catch {
      // Trình duyệt chặn clipboard: bỏ qua
    }
  };

  const iconSize = compact ? 'w-2.5 h-2.5' : 'w-3.5 h-3.5';
  const sizing = iconOnly ? 'p-1' : compact ? 'px-1.5 py-0.5 text-[9px]' : 'px-2.5 py-1 text-xs';

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !text}
      aria-label="Sao chép đoạn mã"
      title={copied ? 'Đã chép!' : 'Sao chép đoạn mã'}
      className={`inline-flex items-center gap-1 shrink-0 rounded-lg font-semibold text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer ${sizing}`}
    >
      {copied ? (
        <>
          <Check className={`${iconSize} text-emerald-400`} />
          {!iconOnly && <span className="text-emerald-400">Đã chép!</span>}
        </>
      ) : (
        <>
          <Copy className={iconSize} />
          {!iconOnly && <span>Sao chép</span>}
        </>
      )}
    </button>
  );
};

/* =====================================================================
 * CodeBlock: hiển thị read-only
 * ===================================================================== */
export interface CodeBlockProps {
  code: string;
  language?: string;
  caption?: string;
  showLineNumbers?: boolean;
  showCopy?: boolean;
  highlight?: boolean;
  /** Tự ngắt dòng code bị nén trên 1 dòng */
  beautify?: boolean;
  /** Bản thu nhỏ cho Flashcard */
  compact?: boolean;
  /** Giới hạn chiều cao vùng code. Truyền chuỗi rỗng để không giới hạn */
  maxHeightClass?: string;
  /** Chặn sự kiện click/phím nổi lên cha (ví dụ: lật thẻ Flashcard) */
  stopPropagation?: boolean;
  className?: string;
}

export const CodeBlock: React.FC<CodeBlockProps> = ({
  code,
  language,
  caption,
  showLineNumbers = false,
  showCopy = true,
  highlight = false,
  beautify = false,
  compact = false,
  maxHeightClass = 'max-h-[35dvh]',
  stopPropagation = false,
  className = '',
}) => {
  const normalized = code.replace(/\r\n/g, '\n').replace(/^\n+|\n+$/g, '');
  const displayCode = beautify ? beautifyCodeSnippet(normalized) : normalized;
  const lines = displayCode.split('\n');

  const stop = stopPropagation ? (e: React.SyntheticEvent) => e.stopPropagation() : undefined;
  const renderLine = (line: string) => (highlight ? renderHighlightedCodeLine(line) : line || ' ');

  const header = (
    <>
      <span className="flex items-center gap-3 min-w-0">
        <LanguageLabel language={language || 'CODE'} compact={compact} inline />
        {caption && !compact && (
          <>
            <span aria-hidden="true" className="h-4 w-px bg-slate-700 shrink-0 hidden sm:block" />
            <span className="text-xs font-medium text-slate-400 truncate hidden sm:inline">{caption}</span>
          </>
        )}
      </span>
      {showCopy && <CopyButton text={displayCode} compact={compact} stopPropagation={stopPropagation} />}
    </>
  );

  const bodySize = compact ? '!text-[11px] sm:!text-xs' : '';
  const bodyPadding = compact ? 'p-2 sm:p-2.5' : 'p-3 sm:p-4';

  return (
    <CodeShell
      header={header}
      compact={compact}
      inline={compact}
      className={`${compact ? 'my-1.5 w-full' : ''} ${className}`}
      onClick={stop}
      onKeyDown={stop}
    >
      <pre className={`${BODY_CLASS} ${bodySize} ${bodyPadding} ${maxHeightClass} overflow-auto overscroll-contain custom-scrollbar m-0 [tab-size:4]`}>
        {showLineNumbers ? (
          <table className="border-collapse w-full">
            <tbody>
              {lines.map((line, idx) => (
                <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="pr-3 pl-1 text-right select-none text-slate-500 text-xs w-8 align-top tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="pl-3 border-l border-slate-800 whitespace-pre-wrap [overflow-wrap:anywhere]">
                    <code>{renderLine(line)}</code>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <code>
            {highlight
              ? lines.map((line, idx) => (
                  <React.Fragment key={idx}>
                    {renderHighlightedCodeLine(line)}
                    {idx < lines.length - 1 ? '\n' : null}
                  </React.Fragment>
                ))
              : displayCode}
          </code>
        )}
      </pre>
    </CodeShell>
  );
};

/* =====================================================================
 * CodeEditor: nhập code, dùng chung vỏ khung với CodeBlock
 * ===================================================================== */
export interface CodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  language: string;
  onChangeLanguage?: (lang: string) => void;
  languages?: { id: string; label: string }[];
  placeholder?: string;
  rows?: number;
  className?: string;
  /** Có giá trị thì hiện nút X ở cuối header để gỡ cả khối code */
  onRemove?: () => void;
  removeTitle?: string;
  /** Nội dung thêm vào header, ngay sau ô chọn ngôn ngữ */
  headerExtra?: React.ReactNode;
  id?: string;
  disabled?: boolean;
  /** Cột số dòng bên trái (tự cuộn theo textarea, tắt tự xuống dòng) */
  showLineNumbers?: boolean;
  /** Số dòng tối thiểu hiển thị ở cột số dòng */
  minLines?: number;
  showCopy?: boolean;
  /** Hiện số dòng • số ký tự ở header */
  showStats?: boolean;
  /** Hiện nút "Xóa code" khi có nội dung */
  showClear?: boolean;
  /** Tự giãn chiều cao theo nội dung */
  autoGrow?: boolean;
  /** Chiều cao tối thiểu (px) khi autoGrow */
  minHeight?: number;
  /** Số dấu cách khi bấm Tab */
  indentSize?: number;
  /** Xử lý phím riêng; gọi e.preventDefault() để bỏ qua xử lý Tab mặc định */
  onKeyDown?: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  textareaRef?: (el: HTMLTextAreaElement | null) => void;
}

export const CodeEditor: React.FC<CodeEditorProps> = ({
  value,
  onChange,
  language,
  onChangeLanguage,
  languages,
  placeholder,
  rows = 5,
  className = '',
  onRemove,
  removeTitle = 'Gỡ khối code',
  headerExtra,
  id,
  disabled = false,
  showLineNumbers = false,
  minLines = 1,
  showCopy = false,
  showStats = true,
  showClear = true,
  autoGrow = false,
  minHeight = 120,
  indentSize = 2,
  onKeyDown,
  textareaRef,
}) => {
  const localRef = useRef<HTMLTextAreaElement | null>(null);
  const gutterRef = useRef<HTMLDivElement | null>(null);

  const lineCount = value ? value.split('\n').length : 0;
  const gutterLines = Math.max(minLines, lineCount || 1);
  const hasCode = value.trim().length > 0;

  useEffect(() => {
    if (!autoGrow) return;
    const el = localRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(minHeight, el.scrollHeight)}px`;
  }, [value, autoGrow, minHeight]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    onKeyDown?.(e);
    if (e.defaultPrevented) return;
    // Tab thụt lề bằng dấu cách
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const indent = ' '.repeat(indentSize);
      onChange(value.substring(0, start) + indent + value.substring(end));
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + indent.length;
      });
    }
  };

  const header = (
    <>
      <div className="flex items-center gap-2 min-w-0 flex-wrap">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
        {onChangeLanguage && languages && languages.length > 0 ? (
          <select
            value={language}
            disabled={disabled}
            onChange={(e) => onChangeLanguage(e.target.value)}
            aria-label="Ngôn ngữ lập trình"
            className="bg-slate-950 border border-slate-700 text-slate-200 text-xs font-semibold font-mono rounded-lg px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer disabled:opacity-50"
          >
            {languages.map((lang) => (
              <option key={lang.id} value={lang.id} className="bg-slate-900 text-slate-200">
                {lang.label}
              </option>
            ))}
          </select>
        ) : (
          <span className={LANG_BADGE_CLASS}>{language || 'CODE'}</span>
        )}
        {headerExtra}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {showStats && (
          <span className="text-[10px] text-slate-400 font-mono">
            {lineCount} dòng • {value.length} ký tự
          </span>
        )}
        {showCopy && <CopyButton text={value} iconOnly disabled={disabled} />}
        {showClear && hasCode && !disabled && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 transition px-2 py-0.5 rounded hover:bg-rose-500/10 cursor-pointer"
            title="Xóa toàn bộ mã nguồn"
          >
            <Trash2 className="w-3 h-3" />
            <span>Xóa code</span>
          </button>
        )}
        {onRemove && (
          <button
            type="button"
            onClick={onRemove}
            disabled={disabled}
            className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 disabled:opacity-40 transition cursor-pointer"
            title={removeTitle}
            aria-label={removeTitle}
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>
    </>
  );

  // Có cột số dòng thì không tự xuống dòng để số dòng khớp với dòng code
  const wrapClass = showLineNumbers ? 'whitespace-pre overflow-x-auto' : '';
  const sizeClass = autoGrow ? 'resize-none overflow-y-hidden' : 'resize-y min-h-[120px] max-h-[260px]';

  const textarea = (
    <textarea
      ref={(el) => {
        localRef.current = el;
        textareaRef?.(el);
      }}
      id={id}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={handleKeyDown}
      onScroll={(e) => {
        if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop;
      }}
      placeholder={placeholder}
      rows={rows}
      spellCheck={false}
      wrap={showLineNumbers ? 'off' : undefined}
      style={autoGrow ? { minHeight: `${minHeight}px` } : undefined}
      className={`${BODY_CLASS} block w-full p-3.5 placeholder:text-slate-600 focus:outline-none disabled:opacity-60 [tab-size:4] ${wrapClass} ${sizeClass} ${
        showLineNumbers ? 'flex-1 min-w-0 !pl-3' : ''
      }`}
    />
  );

  return (
    <CodeShell header={header} className={className}>
      {showLineNumbers ? (
        <div className="flex bg-slate-950">
          {/* Cột số dòng định vị tuyệt đối: chiều cao khung chỉ phụ thuộc textarea */}
          <div aria-hidden="true" className="relative w-11 shrink-0 border-r border-slate-800">
            <div
              ref={gutterRef}
              className={`${BODY_CLASS} absolute inset-0 overflow-hidden py-3.5 pr-2.5 text-right select-none tabular-nums`}
            >
              {Array.from({ length: gutterLines }, (_, idx) => (
                <div key={idx} className={idx < lineCount ? 'text-slate-400' : 'text-slate-600'}>
                  {idx + 1}
                </div>
              ))}
            </div>
          </div>
          {textarea}
        </div>
      ) : (
        textarea
      )}
    </CodeShell>
  );
};
