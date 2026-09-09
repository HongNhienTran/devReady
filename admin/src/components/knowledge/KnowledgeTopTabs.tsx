import React from 'react';
import { Briefcase, FileText, Award } from 'lucide-react';

export type KnowledgeTabType = 'JDS' | 'CVS' | 'RUBRICS';

interface KnowledgeTopTabsProps {
  activeTab: KnowledgeTabType;
  onTabChange: (tab: KnowledgeTabType) => void;
  jdCount: number;
  cvCount: number;
  rubricCount: number;
}

export const KnowledgeTopTabs: React.FC<KnowledgeTopTabsProps> = ({
  activeTab,
  onTabChange,
  jdCount,
  cvCount,
  rubricCount,
}) => {
  return (
    <div className="flex items-center justify-between border-b border-slate-200">
      <div className="flex gap-8">
        <button
          onClick={() => onTabChange('JDS')}
          className={`group flex items-center gap-2 pb-3 pt-1 text-sm font-bold transition-all relative cursor-pointer ${
            activeTab === 'JDS' ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Briefcase className="h-4 w-4" />
          <span>Kho JD Mẫu Chuẩn Hóa</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              activeTab === 'JDS'
                ? 'bg-blue-100/80 text-blue-700'
                : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
            }`}
          >
            {jdCount}
          </span>
          {activeTab === 'JDS' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
          )}
        </button>

        <button
          onClick={() => onTabChange('CVS')}
          className={`group flex items-center gap-2 pb-3 pt-1 text-sm font-bold transition-all relative cursor-pointer ${
            activeTab === 'CVS' ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="h-4 w-4" />
          <span>Kho CV Mẫu & Chuẩn ATS</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              activeTab === 'CVS'
                ? 'bg-blue-100/80 text-blue-700'
                : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
            }`}
          >
            {cvCount}
          </span>
          {activeTab === 'CVS' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
          )}
        </button>

        <button
          onClick={() => onTabChange('RUBRICS')}
          className={`group flex items-center gap-2 pb-3 pt-1 text-sm font-bold transition-all relative cursor-pointer ${
            activeTab === 'RUBRICS' ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Award className="h-4 w-4" />
          <span>Tiêu Chí & Rubrics Phỏng Vấn AI</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${
              activeTab === 'RUBRICS'
                ? 'bg-blue-100/80 text-blue-700'
                : 'bg-slate-100 text-slate-600 group-hover:bg-slate-200'
            }`}
          >
            {rubricCount}
          </span>
          {activeTab === 'RUBRICS' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-t-full" />
          )}
        </button>
      </div>
    </div>
  );
};
