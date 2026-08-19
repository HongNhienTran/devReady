import React from 'react';
import { History, Award, RotateCcw } from 'lucide-react';

interface QuizHistoryItem {
  id: string;
  title: string;
  topic: string;
  score: number;
  total: number;
  mode: 'EXAM' | 'PRACTICE';
  timeSpent: string;
  date: string;
}

const MOCK_QUIZ_HISTORY: QuizHistoryItem[] = [
  {
    id: 'h1',
    title: 'Kiểm tra Kiến thức JavaScript Cốt Lõi',
    topic: 'JavaScript',
    score: 18,
    total: 20,
    mode: 'EXAM',
    timeSpent: '14 phút',
    date: '01/01/2026'
  },
  {
    id: 'h2',
    title: 'React Hooks & State Management Quiz',
    topic: 'React',
    score: 15,
    total: 20,
    mode: 'PRACTICE',
    timeSpent: '20 phút',
    date: '28/12/2025'
  },
  {
    id: 'h3',
    title: 'TypeScript Type System & Generics',
    topic: 'TypeScript',
    score: 19,
    total: 20,
    mode: 'EXAM',
    timeSpent: '12 phút',
    date: '25/12/2025'
  }
];

interface QuizSidebarProps {
  onRetake?: (quizId: string, mode: 'EXAM' | 'PRACTICE') => void;
}

export const QuizSidebar: React.FC<QuizSidebarProps> = ({ onRetake }) => {
  return (
    <div className="rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 p-5 space-y-4 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-bold text-sm sm:text-base">
          <History className="w-4 h-4 text-purple-600 dark:text-purple-400" />
          <span>Lịch sử bài kiểm tra</span>
        </div>
        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
          {MOCK_QUIZ_HISTORY.length} lượt thi
        </span>
      </div>

      {/* History Items List */}
      <div className="space-y-3 max-h-[600px] overflow-y-auto pr-0.5 custom-scrollbar">
        {MOCK_QUIZ_HISTORY.map((item) => {
          const percentage = Math.round((item.score / item.total) * 100);
          const isPassed = percentage >= 80;

          return (
            <div
              key={item.id}
              className="p-3.5 rounded-xl bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 space-y-2.5 shadow-2xs group hover:border-purple-400 transition"
            >
              <div>
                <h5 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white leading-snug group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
                  {item.title}
                </h5>
                <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span>{item.mode === 'EXAM' ? '⏱ Chế độ bài thi' : '💡 Luyện từng câu'}</span>
                  <span>•</span>
                  <span>{item.timeSpent}</span>
                </div>
              </div>

              {/* Score & Badge */}
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-50 dark:bg-slate-800/60 text-xs">
                <span className="text-slate-600 dark:text-slate-400">Kết quả:</span>
                <span
                  className={`font-bold flex items-center gap-1 text-xs px-2 py-0.5 rounded-md ${
                    isPassed
                      ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800'
                      : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border border-amber-300 dark:border-amber-800'
                  }`}
                >
                  <Award className="w-3 h-3" />
                  {item.score}/{item.total} ({percentage}%)
                </span>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between pt-1 text-[11px]">
                <span className="text-slate-400">Ngày: {item.date}</span>
                <button
                  type="button"
                  onClick={() => onRetake?.(item.id, item.mode)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-600 hover:text-white dark:bg-slate-800 dark:hover:bg-purple-600 dark:text-purple-300 transition cursor-pointer"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Làm lại</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
