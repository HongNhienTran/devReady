import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Zap,
} from 'lucide-react';
import {
  candidateService,
  CandidateReadinessOverview,
} from '@/services/candidateService';

const PRIORITY_STYLES: Record<string, string> = {
  HIGH: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800/50',
  MEDIUM:
    'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/50',
  LOW: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800/50',
};

const PRIORITY_LABELS: Record<string, string> = {
  HIGH: 'Ưu tiên cao',
  MEDIUM: 'Đề xuất',
  LOW: 'Ôn tập',
};

export const DashboardReadinessCard: React.FC = () => {
  const navigate = useNavigate();
  const [readiness, setReadiness] = useState<CandidateReadinessOverview | null>(
    null
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    candidateService
      .getReadinessOverview()
      .then((res) => {
        if (res?.data) {
          setReadiness(res.data);
        }
      })
      .catch(() => {
        setReadiness({
          overallReadinessScore: 0,
          topMissingSkills: [],
          dailyTasks: [
            {
              id: 'upload-cv',
              title: 'Tải lên & chấm điểm ATS cho CV',
              description:
                'Phân tích CV giúp AI phát hiện kỹ năng còn thiếu và cá nhân hóa câu hỏi phỏng vấn.',
              actionPath: '/resumes',
              actionLabel: 'Đánh giá CV',
              priority: 'HIGH',
            },
            {
              id: 'quick-interview',
              title: 'Luyện nhanh phỏng vấn',
              description:
                'Thực hành trả lời các câu hỏi trọng tâm với Devie để cải thiện phản xạ và điểm STAR.',
              actionPath: '/interview?mode=quick',
              actionLabel: 'Luyện nhanh',
              priority: 'MEDIUM',
            },
            {
              id: 'wrong-quiz-bank',
              title: 'Ôn lại các câu Quiz từng làm sai',
              description:
                'Củng cố kiến thức nền tảng từ ngân hàng câu hỏi bạn đã từng trả lời nhầm.',
              actionPath: '/quizzes?tab=wrong',
              actionLabel: 'Mở Wrong Bank',
              priority: 'LOW',
            },
          ],
        });
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 animate-pulse">
        <div className="h-5 w-56 bg-slate-200 dark:bg-slate-800 rounded mb-4" />
        <div className="h-24 bg-slate-100 dark:bg-slate-800/60 rounded-xl" />
      </section>
    );
  }

  if (!readiness) return null;

  return (
    <section className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 shadow-sm p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-slate-900 dark:text-white font-extrabold text-base">
          <Sparkles className="w-5 h-5 text-blue-600" />
          <span>Nhiệm vụ gợi ý hôm nay</span>
        </div>

        <button
          type="button"
          onClick={() => navigate('/interview?mode=quick')}
          className="inline-flex items-center justify-center gap-2 self-start sm:self-auto px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold shadow-xs transition-colors cursor-pointer"
        >
          <Zap className="w-4 h-4" />
          Luyện nhanh phỏng vấn
        </button>
      </div>

      <div className="space-y-2.5">
        {readiness.dailyTasks.map((task) => (
          <div
            key={task.id}
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 hover:border-sky-300 dark:hover:border-sky-700 transition-colors"
          >
            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="font-bold text-sm text-slate-900 dark:text-white">
                  {task.title}
                </span>
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                    PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.MEDIUM
                  }`}
                >
                  {PRIORITY_LABELS[task.priority] || 'Đề xuất'}
                </span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed pl-6">
                {task.description}
              </p>
            </div>

            <button
              type="button"
              onClick={() => navigate(task.actionPath)}
              className="inline-flex items-center gap-1.5 shrink-0 self-start sm:self-center px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 dark:bg-sky-950/50 dark:hover:bg-sky-900/60 text-sky-700 dark:text-sky-300 text-xs font-bold transition-colors"
            >
              {task.actionLabel}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </section>
  );
};
