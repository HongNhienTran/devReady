import React from 'react';
import {
  Clock,
  HelpCircle,
  Award,
  Trash2,
  Edit3,
  ChevronRight,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { QuizSetItem } from '@/types';

interface QuizSetCardProps {
  quizSet: QuizSetItem;
  onEdit: () => void;
  onDelete: () => void;
}

const getTopicIcon = (topic: string) => {
  const t = topic?.toLowerCase() || '';
  if (t.includes('react')) return '⚛️';
  if (t.includes('javascript') || t.includes('js')) return 'JS';
  if (t.includes('typescript') || t.includes('ts')) return 'TS';
  if (t.includes('java') && !t.includes('javascript')) return '☕';
  if (t.includes('spring')) return '🍃';
  if (t.includes('python')) return '🐍';
  if (t.includes('docker') || t.includes('devops')) return '🐳';
  if (t.includes('sql') || t.includes('database')) return '🗄️';
  return '📝';
};

const formatPosition = (pos?: string) => {
  if (!pos) return 'Tất cả vị trí';
  return pos
    .replace('_DEVELOPER', ' Dev')
    .replace('_ENGINEER', ' Eng')
    .replace('_', ' ');
};

export const QuizSetCard: React.FC<QuizSetCardProps> = ({
  quizSet,
  onEdit,
  onDelete,
}) => {
  const questionsCount =
    quizSet.totalQuestions ||
    quizSet.total ||
    quizSet.questionsCount ||
    quizSet.questions?.length ||
    0;

  return (
    <Card className="p-5 bg-white border-slate-200 hover:border-purple-300 transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between space-y-4 group">
      {/* Top Header: Logo + Badges + Action buttons */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-purple-50 text-purple-700 font-black text-sm flex items-center justify-center shrink-0 border border-purple-100 shadow-2xs group-hover:scale-105 transition-transform">
              {getTopicIcon(quizSet.topic)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-700 border border-purple-200/60">
                  {quizSet.topic || 'Chung'}
                </span>
                {quizSet.level && (
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    {quizSet.level}
                  </span>
                )}
              </div>
              <span className="text-[11px] text-slate-500 font-medium line-clamp-1 mt-0.5">
                {formatPosition(quizSet.targetPosition)}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onDelete}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
              title="Xóa bộ đề thi"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3
          onClick={onEdit}
          className="text-sm sm:text-base font-bold text-slate-900 leading-snug group-hover:text-purple-600 transition-colors line-clamp-2 min-h-[40px] cursor-pointer"
        >
          {quizSet.title}
        </h3>

        {/* Meta Specs: Questions, Duration, Passing Score */}
        <div className="grid grid-cols-3 gap-2 py-2.5 px-3 rounded-xl bg-slate-50 border border-slate-100 text-xs">
          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
              <HelpCircle className="w-3 h-3 text-purple-500" /> Số câu
            </span>
            <span className="font-bold text-slate-800 mt-0.5">{questionsCount} câu</span>
          </div>

          <div className="flex flex-col items-center justify-center text-center border-x border-slate-200">
            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
              <Clock className="w-3 h-3 text-blue-500" /> Thời lượng
            </span>
            <span className="font-bold text-slate-800 mt-0.5">{quizSet.durationMinutes} phút</span>
          </div>

          <div className="flex flex-col items-center justify-center text-center">
            <span className="text-[10px] text-slate-400 font-medium flex items-center gap-1">
              <Award className="w-3 h-3 text-emerald-500" /> Điểm chuẩn
            </span>
            <span className="font-bold text-emerald-600 mt-0.5">{quizSet.passingScore || 70}%</span>
          </div>
        </div>
      </div>

      {/* Bottom Action */}
      <div className="pt-2 border-t border-slate-100">
        <Button
          variant="secondary"
          size="sm"
          onClick={onEdit}
          className="w-full h-8.5 text-xs font-bold bg-slate-50 hover:bg-purple-50 hover:text-purple-700 hover:border-purple-200 border-slate-200 justify-between transition-all"
        >
          <span className="flex items-center gap-1.5">
            <Edit3 className="w-3.5 h-3.5 text-purple-600" />
            Quản lý & Chỉnh sửa câu hỏi
          </span>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" />
        </Button>
      </div>
    </Card>
  );
};
