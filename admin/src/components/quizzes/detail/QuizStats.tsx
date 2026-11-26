interface QuizSet {
  topic?: string | null;
}

interface QuizQuestion {
  id?: number | string;
  quizId?: number | string | null;
}

interface QuizStatsProps {
  sets?: QuizSet[];
  allQuestions?: QuizQuestion[];
  isLoading?: boolean;
}

export default function QuizStats({
  sets = [],
  allQuestions = [],
  isLoading = false,
}: QuizStatsProps) {
  const totalQuizSets = sets.length;

  const totalTopics = new Set(
    sets.map((set) => (set.topic?.trim() || 'Chung').toLowerCase())
  ).size;

  const totalQuestions = allQuestions.length;
  const unassignedCount = allQuestions.filter((q) => !q.quizId).length;

  const stats = [
    {
      label: 'Nhóm công nghệ',
      value: totalTopics,
      meta: null,
    },
    {
      label: 'Bộ đề Quiz',
      value: totalQuizSets,
      meta: null,
    },
    {
      label: 'Tổng câu hỏi',
      value: totalQuestions,
      meta:
        unassignedCount > 0
          ? `${unassignedCount.toLocaleString('vi-VN')} câu lẻ`
          : null,
    },
  ];

  return (
    <section
      aria-label="Thống kê ngân hàng Quiz"
      className="grid grid-cols-1 sm:grid-cols-3 gap-4"
    >
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-2xl bg-white border-[1.5px] border-slate-300 border-b-[3px] border-b-slate-300 px-5 py-4 shadow-sm flex flex-col justify-between gap-1.5 min-w-0"
        >
          <span className="text-xs font-semibold text-slate-600 truncate">
            {stat.label}
          </span>

          <div className="flex items-baseline gap-2">
            {isLoading ? (
              <span className="inline-block w-12 h-7 rounded-md bg-slate-100 animate-pulse" />
            ) : (
              <>
                <span className="text-2xl font-bold tracking-tight text-slate-900 tabular-nums leading-none">
                  {stat.value.toLocaleString('vi-VN')}
                </span>
                {stat.meta && (
                  <span className="text-xs font-medium text-slate-500 tabular-nums">
                    ({stat.meta})
                  </span>
                )}
              </>
            )}
          </div>
        </div>
      ))}
    </section>
  );
}
