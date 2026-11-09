import React from 'react';
import { FileText } from 'lucide-react';

interface CvDocTypeIconProps {
  fileName?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const CvDocTypeIcon: React.FC<CvDocTypeIconProps> = ({
  fileName = '',
  className = '',
  size = 'md',
}) => {
  const isPdf = /\.pdf$/i.test(fileName);
  const isWord = /\.(docx?|doc)$/i.test(fileName);

  const containerSizes = {
    sm: 'w-8 h-8 rounded-lg',
    md: 'w-10 h-10 rounded-xl',
    lg: 'w-12 h-12 rounded-2xl',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  if (isPdf) {
    return (
      <div
        className={`relative flex items-center justify-center shrink-0 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 shadow-2xs ${containerSizes[size]} ${className}`}
        title="Tài liệu PDF (.pdf)"
      >
        <FileText className={iconSizes[size]} />
        <span className="absolute -bottom-1 -right-1 px-1 py-[0.5px] rounded text-[8px] font-black tracking-wider uppercase bg-rose-600 text-white shadow-2xs leading-none">
          PDF
        </span>
      </div>
    );
  }

  if (isWord) {
    return (
      <div
        className={`relative flex items-center justify-center shrink-0 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900/60 shadow-2xs ${containerSizes[size]} ${className}`}
        title="Tài liệu Word (.docx / .doc)"
      >
        <FileText className={iconSizes[size]} />
        <span className="absolute -bottom-1 -right-1 px-1 py-[0.5px] rounded text-[8px] font-black tracking-wider uppercase bg-blue-600 text-white shadow-2xs leading-none">
          DOC
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-700 shadow-2xs ${containerSizes[size]} ${className}`}
      title="Tài liệu CV"
    >
      <FileText className={iconSizes[size]} />
    </div>
  );
};
