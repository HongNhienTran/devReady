import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminLearningMonitorService, LearnerDetailData } from '@/services/adminLearningMonitorService';

export const LearningCandidateDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [detailData, setDetailData] = useState<LearnerDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setIsLoading(true);
    adminLearningMonitorService
      .getLearnerDetail(id)
      .then((res) => {
        if (!mounted) return;
        if (res?.data) {
          setDetailData(res.data);
        } else {
          setErrorMsg('Không tìm thấy dữ liệu học tập của học viên này.');
        }
      })
      .catch(() => {
        if (mounted) setErrorMsg('Không thể tải dữ liệu học tập từ máy chủ.');
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

  const activityDays =
    detailData?.activityHeatmap && detailData.activityHeatmap.length === 28
      ? detailData.activityHeatmap
      : Array(28).fill(0);

  const activeCount = detailData?.activeDaysInLast28Days ?? activityDays.filter((x) => x > 0).length;
  const studiedSets = detailData?.studiedSets ?? [];
  const recentQuizHistory = detailData?.recentQuizzes ?? [];

  return (
    <div className="max-w-6xl mx-auto space-y-5 animate-fadeIn pb-10">
      <div>
        <button
          type="button"
          onClick={() => navigate('/learning-monitor/list')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-blue-600 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách tiến độ học tập</span>
        </button>
      </div>

      {isLoading ? (
        <Card className="p-16 text-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-500">Đang tải dữ liệu học tập từ hệ thống...</p>
        </Card>
      ) : errorMsg || !detailData ? (
        <Card className="p-10 text-center">
          <p className="text-sm font-bold text-slate-800">{errorMsg || 'Không có dữ liệu'}</p>
        </Card>
      ) : (
        <div className="space-y-5">
          {/* Top Summary Card */}
          <Card className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">{detailData.fullName}</h1>
              <p className="text-sm text-slate-600 mt-1">
                {detailData.email} · Vị trí: <strong className="text-slate-800">{detailData.targetPosition}</strong>
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-50 text-blue-800 border border-blue-200 font-bold text-sm shrink-0">
              <span>Hoạt động: {activeCount} / 28 ngày</span>
            </div>
          </Card>

          {/* 28-Day Consistency Heatmap */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-900">
                Tần suất hoạt động 4 tuần gần nhất
              </h2>
              <span className="text-xs font-bold text-slate-500">
                Đã học {activeCount} / 28 ngày
              </span>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
              <div className="grid grid-cols-7 gap-2">
                {activityDays.map((active, idx) => (
                  <div
                    key={idx}
                    title={`Ngày ${idx + 1}: ${active ? 'Có học tập' : 'Nghỉ'}`}
                    className={`h-9 rounded-lg flex items-center justify-center text-xs font-bold transition ${
                      active ? 'bg-blue-600 text-white' : 'bg-slate-200/80 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 mt-3 px-0.5 font-medium">
                <span>Tuần 1</span>
                <span>Tuần 2</span>
                <span>Tuần 3</span>
                <span>Tuần 4 (Hiện tại)</span>
              </div>
            </div>
          </Card>

          {/* Studied Flashcards Sets & Recent Quizzes */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <Card className="p-6 space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">
                Bộ thẻ Flashcard đã ôn tập ({studiedSets.length})
              </h2>
              {studiedSets.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                  Học viên chưa thực hiện lượt ôn thẻ Flashcard nào.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {studiedSets.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="font-bold text-slate-900 truncate">{s.title}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {s.topic} · Đã học {s.cardsLearned}/{s.totalCards} thẻ
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg font-bold text-xs bg-blue-50 text-blue-700 border border-blue-200 shrink-0">
                        Ghi nhớ {s.mastery}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <Card className="p-6 space-y-3">
              <h2 className="text-base font-extrabold text-slate-900">
                Lịch sử làm bài Quiz gần đây ({recentQuizHistory.length})
              </h2>
              {recentQuizHistory.length === 0 ? (
                <div className="p-6 rounded-xl border border-dashed border-slate-200 text-center text-xs text-slate-400">
                  Chưa có bài thi trắc nghiệm Quiz nào được hoàn thành.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentQuizHistory.map((q, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-sm"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="font-bold text-slate-900 truncate">{q.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {q.date} · Chủ đề {q.level}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-extrabold text-base text-emerald-600">{q.score}</span>
                        <span className="text-xs text-slate-400"> / 100</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
