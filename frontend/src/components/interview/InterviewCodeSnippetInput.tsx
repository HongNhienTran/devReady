import React from 'react';
import { Code2, ChevronDown, ChevronUp, Trash2 } from 'lucide-react';

export interface SupportedLanguage {
  id: string;
  label: string;
}

export const INTERVIEW_LANGUAGES: SupportedLanguage[] = [
  { id: 'java', label: 'Java' },
  { id: 'javascript', label: 'JavaScript' },
  { id: 'typescript', label: 'TypeScript' },
  { id: 'python', label: 'Python' },
  { id: 'csharp', label: 'C# (.NET)' },
  { id: 'cpp', label: 'C++' },
  { id: 'sql', label: 'SQL' },
  { id: 'golang', label: 'Go' },
  { id: 'html', label: 'HTML/CSS' },
  { id: 'code', label: 'Khác / Chung' },
];

export const formatAnswerWithCode = (
  text: string,
  code?: string,
  language: string = 'code'
): string => {
  const cleanText = text?.trim() || '';
  const cleanCode = code?.trim() || '';

  if (!cleanCode) return cleanText;

  const langTag = language && language.toLowerCase() !== 'code' ? language.toLowerCase() : 'code';
  if (!cleanText) {
    return `\`\`\`${langTag}\n${cleanCode}\n\`\`\``;
  }
  return `${cleanText}\n\n\`\`\`${langTag}\n${cleanCode}\n\`\`\``;
};

interface InterviewCodeSnippetInputProps {
  code: string;
  onChangeCode: (code: string) => void;
  language: string;
  onChangeLanguage: (lang: string) => void;
  isOpen: boolean;
  onToggle: () => void;
  placeholder?: string;
  className?: string;
}

export const InterviewCodeSnippetInput: React.FC<InterviewCodeSnippetInputProps> = ({
  code,
  onChangeCode,
  language,
  onChangeLanguage,
  isOpen,
  onToggle,
  placeholder,
  className = '',
}) => {
  const lineCount = code ? code.split('\n').length : 0;
  const hasCode = Boolean(code && code.trim().length > 0);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Hỗ trợ phím Tab để thụt lề 2 spaces
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = e.currentTarget;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const newValue = code.substring(0, start) + '  ' + code.substring(end);
      onChangeCode(newValue);
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      });
    }
  };

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Nút Toggle mở / đóng ô nhập Code */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onToggle}
          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border ${
            isOpen || hasCode
              ? 'bg-slate-900 text-emerald-400 border-emerald-500/40 shadow-xs'
              : 'bg-[#E4EEFD] hover:bg-[#D8E6FC] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#162B4D] dark:text-slate-200 border-[#CEDFF9] dark:border-slate-700'
          }`}
        >
          <Code2 className="w-3.5 h-3.5 text-[#1D7A63] dark:text-emerald-400" />
          <span>{isOpen ? 'Thu gọn khung Code' : 'Đính kèm Code Snippet'}</span>
          {hasCode && (
            <span className="ml-1 px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-400 text-[10px] font-mono font-bold">
              {lineCount} dòng
            </span>
          )}
          {isOpen ? (
            <ChevronUp className="w-3.5 h-3.5 text-[#4A658E] dark:text-slate-400 ml-0.5" />
          ) : (
            <ChevronDown className="w-3.5 h-3.5 text-[#4A658E] dark:text-slate-400 ml-0.5" />
          )}
        </button>

        {hasCode && !isOpen && (
          <span className="text-[11px] font-mono text-emerald-600 dark:text-emerald-400 font-medium">
            ✓ Đã có {lineCount} dòng code đính kèm
          </span>
        )}
      </div>

      {/* Khung Code Snippet theo style báo cáo */}
      {isOpen && (
        <div className="rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-900 text-slate-100 shadow-md transition animate-fadeIn">
          {/* Header tương tự khung Code Snippet ở báo cáo */}
          <div className="bg-slate-800/90 px-3.5 py-2 border-b border-slate-700/70 flex items-center justify-between flex-wrap gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <select
                value={language}
                onChange={(e) => onChangeLanguage(e.target.value)}
                className="bg-slate-950 border border-slate-700 text-slate-200 text-xs font-semibold font-mono rounded-lg px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
              >
                {INTERVIEW_LANGUAGES.map((lang) => (
                  <option key={lang.id} value={lang.id}>
                    {lang.label}
                  </option>
                ))}
              </select>
              <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 hidden sm:inline">
                Code Snippet Editor
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 font-mono">
                {lineCount} dòng • {code.length} ký tự
              </span>
              {hasCode && (
                <button
                  type="button"
                  onClick={() => onChangeCode('')}
                  className="inline-flex items-center gap-1 text-[11px] text-rose-400 hover:text-rose-300 transition px-2 py-0.5 rounded hover:bg-rose-500/10 cursor-pointer"
                  title="Xóa toàn bộ mã nguồn"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>Xóa code</span>
                </button>
              )}
            </div>
          </div>

          {/* Textarea gõ code */}
          <div className="relative">
            <textarea
              value={code}
              onChange={(e) => onChangeCode(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={
                placeholder ||
                '// Viết hoặc dán mã nguồn minh họa giải pháp kỹ thuật của bạn tại đây...\n// Hỗ trợ phím Tab để thụt lề chuẩn'
              }
              rows={5}
              spellCheck={false}
              className="w-full p-3.5 bg-slate-950 text-emerald-300 dark:text-emerald-300 font-mono text-xs sm:text-sm leading-relaxed placeholder:text-slate-600 focus:outline-none resize-y min-h-[120px] max-h-[260px]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
