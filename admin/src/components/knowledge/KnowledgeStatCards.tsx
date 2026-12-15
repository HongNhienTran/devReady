import React from 'react';
import { Card } from '@/components/ui/Card';

interface JdStatCardsProps {
  totalJds: number;
  activeJds: number;
}

export const JdStatCards: React.FC<JdStatCardsProps> = ({
  totalJds,
  activeJds,
}) => {
  const hiddenJds = Math.max(0, totalJds - activeJds);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Tổng JD mẫu
        </p>
        <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
          {totalJds}
        </h3>
      </Card>

      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Đang hiển thị
        </p>
        <h3 className="text-2xl font-extrabold text-emerald-600 mt-1">
          {activeJds}
        </h3>
      </Card>

      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Đang ẩn
        </p>
        <h3 className="text-2xl font-extrabold text-slate-500 mt-1">
          {hiddenJds}
        </h3>
      </Card>
    </div>
  );
};

interface QuestionBankStatCardsProps {
  totalQuestions: number;
  positionsCount: number;
  categoriesCount: number;
  typesCount: number;
}

export const QuestionBankStatCards: React.FC<QuestionBankStatCardsProps> = ({
  totalQuestions,
  positionsCount,
  categoriesCount,
  typesCount,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Tổng câu hỏi
        </p>
        <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
          {totalQuestions.toLocaleString('vi-VN')}
        </h3>
      </Card>

      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Vị trí hỗ trợ
        </p>
        <h3 className="text-2xl font-extrabold text-brand-600 mt-1">
          {positionsCount}
        </h3>
      </Card>

      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Chủ đề kỹ thuật
        </p>
        <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
          {categoriesCount}
        </h3>
      </Card>

      <Card className="p-4 min-h-[112px] flex flex-col justify-between">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          Loại câu hỏi
        </p>
        <h3 className="text-2xl font-extrabold text-slate-900 mt-1">
          {typesCount}
        </h3>
      </Card>
    </div>
  );
};
