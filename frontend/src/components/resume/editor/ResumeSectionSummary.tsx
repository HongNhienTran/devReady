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
    <div className="p-6 sm:p-7 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/95 border-b-[3px] border-b-slate-300/90 dark:border-slate-800 shadow-[0_12px_28px_-6px_rgba(15,23,42,0.09),0_4px_12px_-3px_rgba(15,23,42,0.05)] space-y-5">
      <div className="flex items-center justify-between gap-3 border-b-2 border-slate-100 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200/80 dark:border-blue-800/80 flex items-center justify-center shrink-0">
            <FileText className="w-4.5 h-4.5 stroke-[2.2]" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-slate-900 dark:text-white">
              Tóm tắt nghề nghiệp (Summary)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Đoạn giới thiệu ngắn gọn giúp nhà tuyển dụng và ATS nắm bắt nhanh thế mạnh
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleInsertTemplate}
          className="px-3 py-1.5 rounded-xl text-xs font-bold text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/50 flex items-center gap-1.5 cursor-pointer shrink-0 transition"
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
