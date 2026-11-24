import React, { useRef, useEffect, useState, useId } from 'react';
import { Code2, Copy, Check } from 'lucide-react';
import clsx from 'clsx';

interface CodeSnippetEditorProps {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/**
 * Dark-themed monospace code editor with line numbers and auto-expanding height.
 */
export const CodeSnippetEditor: React.FC<CodeSnippetEditorProps> = ({
  label = 'Đoạn mã mẫu (nếu có)',
  value,
  onChange,
  placeholder = 'Nhập đoạn mã mẫu...',
  disabled = false,
  className,
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [copied, setCopied] = useState(false);
  const editorId = useId();

  const lines = value ? value.split('\n') : [''];
  const lineCount = Math.max(1, lines.length);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.max(70, el.scrollHeight)}px`;
  }, [value]);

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
          'relative flex rounded-[10px] bg-[#1E1E1E] border border-[#2D2D2D] overflow-hidden transition duration-150',
          'focus-within:border-[#1769AA] focus-within:ring-[3px] focus-within:ring-[#E8F2FC]'
        )}
      >
        {/* Line Numbers Gutter */}
        <div
          aria-hidden="true"
          className="py-3 pl-3.5 pr-3 text-right font-mono text-[13.5px] leading-6 text-[#858585] select-none border-r border-[#2D2D2D] min-w-[44px]"
        >
          {Array.from({ length: lineCount }, (_, idx) => (
            <div key={idx}>{idx + 1}</div>
          ))}
        </div>

        {/* Code Input */}
        <textarea
          ref={textareaRef}
          id={editorId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          disabled={disabled}
          spellCheck={false}
          rows={2}
          className="flex-1 min-h-[70px] w-full py-3 pl-3.5 pr-11 bg-transparent font-mono text-[13.5px] leading-6 text-[#F1F5F9] placeholder:text-[#858585] outline-none resize-none overflow-hidden"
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

