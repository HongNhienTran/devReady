import React, { useRef, useEffect, useState, useId } from 'react';
import { Code2, Copy, Check } from 'lucide-react';
import clsx from 'clsx';

interface CodeSnippetEditorProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minHeight?: number;
  minLines?: number;
  className?: string;
}

/**
 * Dark-themed monospace code editor with line numbers, Tab indentation, and auto-expanding height.
 */
export const CodeSnippetEditor: React.FC<CodeSnippetEditorProps> = ({
  label = 'Đoạn mã mẫu (nếu có)',
  value,
  onChange,
  placeholder = 'Nhập đoạn mã mẫu...',
  disabled = false,
  minHeight = 192,
  minLines = 7,
  className,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);
  const editorId = useId();

  const typedLines = value ? value.split('\n').length : 1;
  const lineCount = Math.max(minLines, typedLines);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(minHeight, el.scrollHeight)}px`;
  }, [value, minHeight]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart;
      const end = el.selectionEnd;
      const nextValue = `${value.substring(0, start)}  ${value.substring(end)}`;
      onChange(nextValue);
      requestAnimationFrame(() => {
        if (textareaRef.current) {
          textareaRef.current.selectionStart = start + 2;
          textareaRef.current.selectionEnd = start + 2;
        }
      });
    }
  };

  const handleCopy = async () => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard unavailable in restricted contexts
    }
  };

  return (
    <div className={clsx('w-full', className)}>
      <label
        htmlFor={editorId}
        className="flex items-center gap-2 text-[14px] font-semibold text-[#152B43] mb-2"
      >
        <span className="text-[#1769AA] flex items-center shrink-0">
          <Code2 className="w-[19px] h-[19px]" strokeWidth={2} />
        </span>
        <span>{label}</span>
      </label>

      <div
        className={clsx(
          'relative flex rounded-[10px] bg-[#1E1E1E] border-[1.5px] border-[#334E68] overflow-hidden transition duration-150',
          'focus-within:border-[#1769AA] focus-within:ring-[3px] focus-within:ring-[#1769AA]/15'
        )}
      >
        {/* Line Numbers Gutter */}
        <div
          aria-hidden="true"
          className="py-3.5 pl-3.5 pr-3 text-right font-mono text-[13.5px] leading-6 text-[#6E7681] bg-[#181818] select-none border-r border-[#2D2D2D] min-w-[46px]"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div
              key={idx}
              className={clsx(idx < typedLines ? 'text-[#9CA3AF]' : 'text-[#4B5563]')}
            >
              {idx + 1}
            </div>
          ))}
        </div>

        {/* Code Input */}
        <textarea
          ref={textareaRef}
          id={editorId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={disabled}
          spellCheck={false}
          rows={minLines}
          style={{ minHeight: `${minHeight}px` }}
          className="flex-1 w-full py-3.5 pl-4 pr-11 bg-transparent font-mono text-[13.5px] leading-6 text-[#F1F5F9] placeholder:text-[#858585] outline-none resize-y"
        />

        {/* Copy Button */}
        <button
          type="button"
          onClick={handleCopy}
          disabled={!value}
          aria-label="Sao chép đoạn mã"
          title="Sao chép đoạn mã"
          className="absolute right-2.5 top-2.5 p-1.5 rounded-md text-[#9CA3AF] hover:text-[#FFFFFF] hover:bg-[#2D2D2D] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
        >
          {copied ? (
            <Check className="w-4 h-4 text-[#F2BD38]" strokeWidth={2} />
          ) : (
            <Copy className="w-4 h-4" strokeWidth={2} />
          )}
        </button>
      </div>
    </div>
  );
};
