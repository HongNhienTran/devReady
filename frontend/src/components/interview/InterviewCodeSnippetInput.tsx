import React from 'react';
import { Code2, ChevronDown, ChevronUp } from 'lucide-react';
import { CodeEditor } from '@/components/ui/CodeBlock';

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

  return (
    <div className={`space-y-2 ${className}`}>
      {/* Nút Toggle mở / đóng ô nhập Code */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onToggle}
          className='inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer border bg-[#E4EEFD] hover:bg-[#D8E6FC] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#162B4D] dark:text-slate-200 border-[#CEDFF9] dark:border-slate-700'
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

      {/* Khung nhập code dùng chung với CodeBlock */}
      {isOpen && (
        <CodeEditor
          className="shadow-md transition animate-fadeIn"
          value={code}
          onChange={onChangeCode}
          language={language}
          onChangeLanguage={onChangeLanguage}
          languages={INTERVIEW_LANGUAGES}
          placeholder={
            placeholder ||
            '// Viết hoặc dán mã nguồn minh họa giải pháp kỹ thuật của bạn tại đây...\n// Hỗ trợ phím Tab để thụt lề chuẩn'
          }
          rows={5}
        />
      )}
    </div>
  );
};
