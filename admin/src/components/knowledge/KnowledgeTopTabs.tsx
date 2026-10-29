import React from 'react';
import { Briefcase, MessageSquare, Award } from 'lucide-react';

export type KnowledgeTabType = 'JDS' | 'QUESTIONS' | 'RUBRICS';

interface KnowledgeTopTabsProps {
  activeTab: KnowledgeTabType;
  onTabChange: (tab: KnowledgeTabType) => void;
  jdCount: number;
  questionCount: number;
  rubricCount: number;
}

export const KnowledgeTopTabs: React.FC<KnowledgeTopTabsProps> = ({
  activeTab,
  onTabChange,
  jdCount,
  questionCount,
  rubricCount,
}) => {
  const tabs = [
    {
      id: 'JDS' as KnowledgeTabType,
      label: 'JD Mẫu Luyện Tập (DB)',
      icon: Briefcase,
      count: jdCount,
    },
    {
      id: 'QUESTIONS' as KnowledgeTabType,
      label: 'Ngân Hàng Câu Hỏi Phỏng Vấn',
      icon: MessageSquare,
      count: questionCount,
    },
    {
      id: 'RUBRICS' as KnowledgeTabType,
      label: 'Tiêu Chuẩn Phỏng Vấn (Rubrics)',
      icon: Award,
      count: rubricCount,
    },
  ];

  return (
    <div className="border-b border-slate-200 bg-white rounded-xl px-2 shadow-2xs">
      <div className="flex flex-wrap gap-1 sm:gap-6">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`group flex items-center gap-2 py-3 px-2 sm:px-3 text-xs sm:text-sm font-semibold transition-all relative cursor-pointer ${
                isActive ? 'text-blue-600' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className={`w-4 h-4 transition ${isActive ? 'text-blue-600' : 'text-slate-400 group-hover:text-slate-600'}`} />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold transition ${
                  isActive
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                }`}
              >
                {tab.count}
              </span>
              {isActive && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-600 rounded-full" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
