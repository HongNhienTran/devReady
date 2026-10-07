import React, { useRef, useEffect } from 'react';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { FileText, Sparkles } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
}

const AutoResizeTextarea: React.FC<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
> = ({ value, onChange, className, ...props }) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.max(80, textareaRef.current.scrollHeight)}px`;
    }
  }, [value]);

  return (
    <textarea
      ref={textareaRef}
      value={value}
      onChange={(e) => {
        if (textareaRef.current) {
          textareaRef.current.style.height = 'auto';
          textareaRef.current.style.height = `${Math.max(80, textareaRef.current.scrollHeight)}px`;
        }
        onChange?.(e);
      }}
      className={`resize-none overflow-hidden ${className || ''}`}
      {...props}
    />
  );
};

export const ResumeSectionSummary: React.FC<Props> = ({ data, onChange }) => {
  const handleInsertTemplate = () => {
    const template = `Lập trình viên nhiệt huyết với kinh nghiệm thực chiến về ${data.skills?.slice(0, 3).join(', ') || 'các công nghệ hiện đại'}. Thành thạo xây dựng hệ thống hiệu năng cao, tối ưu hóa trải nghiệm người dùng và áp dụng các phương pháp Clean Architecture, Agile.`;
    onChange({ summary: template });
  };

  return (
    <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs space-y-5">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3.5">
        <div className="flex items-center gap-2.5">
          <FileText className="w-4.5 h-4.5 text-slate-700 dark:text-slate-300 stroke-[2.2]" />
          <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
            Tóm Tắt Nghề Nghiệp (Summary)
          </h3>
        </div>

        <button
          type="button"
          onClick={handleInsertTemplate}
          className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 flex items-center gap-1 hover:underline cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gợi ý mẫu AI</span>
        </button>
      </div>

      <div className="space-y-2">
        <AutoResizeTextarea
          value={data.summary || ''}
          onChange={(e) => onChange({ summary: e.target.value })}
          placeholder="Tóm tắt ngắn gọn 2 - 4 câu về thế mạnh công nghệ, số năm kinh nghiệm và mục tiêu đóng góp cho doanh nghiệp..."
          className="w-full p-4 rounded-xl text-sm font-medium bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/90 dark:border-slate-700/80 text-slate-700 dark:text-slate-200 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400/80 leading-relaxed shadow-2xs transition-all"
        />
        <p className="text-xs text-slate-500 dark:text-slate-400">
          💡 Mẹo ATS: Nêu bật từ khóa vị trí mục tiêu và các công nghệ cốt lõi bạn thành thạo nhất ngay trong 2 dòng đầu.
        </p>
      </div>
    </div>
  );
};
