import React, { useEffect, useState } from 'react';
import { Flame, Layers, Award, Calendar, Loader2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { CandidateLearningRecord } from './LearningMonitorTable';
import { adminLearningMonitorService, LearnerDetailData } from '@/services/adminLearningMonitorService';

interface LearningCandidateDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  record: CandidateLearningRecord | null;
}

export const LearningCandidateDetailModal: React.FC<LearningCandidateDetailModalProps> = ({
  isOpen,
  onClose,
  record,
}) => {
  const [detailData, setDetailData] = useState<LearnerDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isOpen && record?.id) {
      setIsLoading(true);
      adminLearningMonitorService
        .getLearnerDetail(record.id)
        .then((res) => {
          if (res?.data) {
            setDetailData(res.data);
          } else {
            setDetailData(null);
          }
        })
        .catch((err) => {
          console.error('Error fetching learner detail:', err);
          setDetailData(null);
        })
        .finally(() => {
          setIsLoading(false);
        });
    } else {
      setDetailData(null);
    }
  }, [isOpen, record?.id]);

  if (!record) return null;

  const activityDays = detailData?.activityHeatmap && detailData.activityHeatmap.length === 28
    ? detailData.activityHeatmap
    : Array(28).fill(0);

  const activeCount = detailData?.activeDaysInLast28Days ?? activityDays.filter((x) => x > 0).length;
  const studiedSets = detailData?.studiedSets ?? [];
  const recentQuizHistory = detailData?.recentQuizzes ?? [];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Nhật ký Học tập: ${record.fullName}`}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Top Summary Bar */}
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <h4 className="text-sm font-bold text-slate-900">{record.fullName}</h4>
            <p className="text-xs text-slate-500">{record.email} • {record.targetPosition}</p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-black bg-amber-50 text-amber-700 border border-amber-200">
              <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
              Streak: {record.streak} ngày
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-2">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="text-xs font-medium">Đang tải dữ liệu học tập từ hệ thống...</span>
          </div>
        ) : (
          <>
            {/* 28-Day Consistency Heatmap */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-blue-600" /> Tần suất hoạt động 4 tuần gần nhất
                </h5>
                <span className="text-[11px] text-slate-400">Đã học {activeCount} / 28 ngày</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-50/70 border border-slate-200">
                <div className="grid grid-cols-7 gap-1.5">
                  {activityDays.map((active, idx) => (
                    <div
                      key={idx}
                      title={`Ngày ${idx + 1}: ${active ? 'Có học tập' : 'Nghỉ'}`}
                      className={`h-6 rounded-md flex items-center justify-center text-[10px] font-bold transition ${
                        active
                          ? 'bg-blue-600 text-white shadow-2xs'
                          : 'bg-slate-200/80 text-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between text-[10px] text-slate-400 mt-2 px-0.5">
                  <span>Tuần 1</span>
                  <span>Tuần 2</span>
                  <span>Tuần 3</span>
                  <span>Tuần 4 (Hiện tại)</span>
                </div>
              </div>
            </div>

            {/* Studied Flashcards Sets */}
            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-600" /> Bộ thẻ flashcard đã ôn tập
              </h5>
              {studiedSets.length === 0 ? (
                <div className="p-3 rounded-lg border border-dashed border-slate-200 text-center text-xs text-slate-400">
                  Học viên chưa thực hiện lượt ôn thẻ Flashcard nào.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {studiedSets.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">{s.title}</p>
                        <p className="text-[11px] text-slate-400">{s.topic} • Đã học {s.cardsLearned}/{s.totalCards} thẻ</p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md font-bold text-[11px] bg-blue-50 text-blue-700 border border-blue-100">
                        Ghi nhớ {s.mastery}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Quizzes */}
            <div>
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-2 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-emerald-600" /> Lịch sử làm bài Quiz gần đây
              </h5>
              {recentQuizHistory.length === 0 ? (
                <div className="p-3 rounded-lg border border-dashed border-slate-200 text-center text-xs text-slate-400">
                  Chưa có bài thi trắc nghiệm Quiz nào được hoàn thành.
                </div>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {recentQuizHistory.map((q, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-slate-200 text-xs"
                    >
                      <div>
                        <p className="font-bold text-slate-800">{q.name}</p>
                        <p className="text-[11px] text-slate-400">{q.date} • Chủ đề {q.level}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-extrabold text-sm text-emerald-600">{q.score}</span>
                        <span className="text-[10px] text-slate-400"> / 100</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <div className="flex items-center justify-end pt-3 border-t border-slate-100">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Đóng
          </Button>
        </div>
      </div>
    </Modal>
  );
};
