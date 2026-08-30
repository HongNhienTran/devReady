import React from 'react';
import { CvStructuredContentDto } from '@/types/resumeEditor';
import { FileText, Sparkles } from 'lucide-react';

interface Props {
  data: CvStructuredContentDto;
  onChange: (updated: Partial<CvStructuredContentDto>) => void;
}

export const ResumeSectionSummary: React.FC<Props> = ({ data, onChange }) => {
  const handleInsertTemplate = () => {
    const template = `Lập trình viên nhiệt huyết với kinh nghiệm thực chiến về ${data.skills?.slice(0, 3).join(', ') || 'các công nghệ hiện đại'}. Thành thạo xây dựng hệ thống hiệu năng cao, tối ưu hóa trải nghiệm người dùng và áp dụng các phương pháp Clean Architecture, Agile.`;
    onChange({ summary: template });
  };

  return (
    <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-brand-600 dark:text-brand-400" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white uppercase tracking-wider">
            Tóm Tắt Nghề Nghiệp (Summary)
          </h3>
        </div>

        <button
          type="button"
          onClick={handleInsertTemplate}
          className="text-xs font-semibold text-brand-600 dark:text-brand-400 hover:text-brand-700 flex items-center gap-1 hover:underline cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gợi ý mẫu AI</span>
        </button>
      </div>

      <div className="space-y-1.5">
        <textarea
          rows={4}
          value={data.summary || ''}
          onChange={(e) => onChange({ summary: e.target.value })}
          placeholder="Tóm tắt ngắn gọn 2 - 4 câu về thế mạnh công nghệ, số năm kinh nghiệm và mục tiêu đóng góp cho doanh nghiệp..."
          className="w-full p-3.5 rounded-xl text-sm bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 leading-relaxed"
        />
        <p className="text-xs text-slate-400">
          💡 Mẹo ATS: Nêu bật từ khóa vị trí mục tiêu và các công nghệ cốt lõi bạn thành thạo nhất ngay trong 2 dòng đầu.
        </p>
      </div>
    </div>
  );
};
