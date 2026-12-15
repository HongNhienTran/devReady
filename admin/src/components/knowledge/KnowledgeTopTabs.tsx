import React from 'react';
import { TabDropdown, TabDropdownItem } from '@/components/ui/TabDropdown';

export type KnowledgeTabType = 'JDS' | 'QUESTIONS';

interface KnowledgeTopTabsProps {
  activeTab: KnowledgeTabType;
  onTabChange: (tab: KnowledgeTabType) => void;
  jdCount: number;
  questionCount: number;
}

export const KnowledgeTopTabs: React.FC<KnowledgeTopTabsProps> = ({
  activeTab,
  onTabChange,
  jdCount,
  questionCount,
}) => {
  const tabs: TabDropdownItem<KnowledgeTabType>[] = [
    { id: 'JDS', label: 'JD Mẫu Luyện Tập (DB)', count: jdCount },
    { id: 'QUESTIONS', label: 'Ngân Hàng Câu Hỏi Phỏng Vấn', count: questionCount },
  ];

  return (
    <div className="flex items-center justify-between gap-3">
      <TabDropdown items={tabs} activeId={activeTab} onChange={onTabChange} />
    </div>
  );
};
