import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Award,
  Sparkles,
  Clock,
  Video,
  MessageSquare,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  BarChart3,
  Calendar,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminInterviewService } from '@/services/adminInterviewService';
import { AdminInterviewDetail } from '@/types';

export const InterviewDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [session, setSession] = useState<AdminInterviewDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadSession = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const res = await adminInterviewService.getSessionDetail(id);
      if (res.data) {
        setSession(res.data);
      }
    } catch (e) {
      console.error('Failed to load session detail:', e);
      setSession(null);
    } finally {
      setIsLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-3">
        <span className="w-10 h-10 border-3 border-purple-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm text-slate-400">Đang tải transcript phiên phỏng vấn...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="text-center py-20 space-y-4">
        <div className="p-4 rounded-full bg-slate-800/80 w-16 h-16 mx-auto flex items-center justify-center text-slate-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <p className="text-base font-semibold text-slate-300">Không tìm thấy thông tin phiên phỏng vấn này.</p>
        <Button variant="secondary" onClick={() => navigate('/interviews')}>
          Quay lại danh sách phiên phỏng vấn
        </Button>
      </div>
    );
  }

  const evalReport = session.evaluation;
  const overall = evalReport?.overallScore ?? session.overallScore;

  const scoreMetrics = [
    { label: 'Kỹ thuật chuyên môn', score: evalReport?.technicalScore },
    { label: 'Giải quyết vấn đề', score: evalReport?.problemSolvingScore },
    { label: 'Kỹ năng giao tiếp', score: evalReport?.communicationScore },
    { label: 'Sự tự tin', score: evalReport?.confidenceScore },
    { label: 'Tập trung chú ý', score: evalReport?.focusScore },
    { label: 'Tác phong phỏng vấn', score: evalReport?.attireScore },
  ].filter((m) => m.score !== undefined && m.score !== null);

  const formatDuration = (seconds?: number) => {
    if (!seconds) return 'N/A';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} phút ${secs} giây`;
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('/interviews')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-400 hover:text-white transition group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          <span>Quay lại danh sách phiên phỏng vấn</span>
        </button>

        {(() => {
          const map: Record<string, { label: string; variant: 'success' | 'warning' | 'info' | 'danger' | 'neutral' }> = {
            COMPLETED: { label: 'Hoàn thành đánh giá', variant: 'success' },
            IN_PROGRESS: { label: 'Đang diễn ra', variant: 'info' },
            INITIALIZED: { label: 'Chờ bắt đầu', variant: 'warning' },
            CANCELLED: { label: 'Đã hủy', variant: 'danger' },
          };
          const conf = map[session.status] || { label: session.status, variant: 'neutral' };
          return <Badge variant={conf.variant}>{conf.label}</Badge>;
        })()}
      </div>

      {/* Main Header Summary Card */}
      <Card className="p-6 sm:p-8 bg-slate-900/60 border-slate-800">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-purple-500/15 text-purple-400 border border-purple-500/30">
                {session.position}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-800 text-slate-400 border border-slate-700">
                {session.targetLevel || 'INTERN'}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                {session.interviewType === 'VIDEO_CALL' ? (
                  <>
                    <Video className="w-3.5 h-3.5 text-purple-400" /> Video Call AI
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-3.5 h-3.5 text-sky-400" /> Text Chat AI
                  </>
                )}
              </span>
            </div>

            <h1 className="text-2xl font-black text-white tracking-tight">
              Báo cáo Phỏng vấn: {session.candidateName || 'Ứng viên'}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
              <span>Email: <strong className="text-slate-200">{session.candidateEmail}</strong></span>
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" /> Thời lượng: {formatDuration(session.durationSeconds)}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-slate-500" />
                Khởi tạo: {session.createdAt ? new Date(session.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
              </span>
            </div>
          </div>

          {/* Overall Score Badge */}
          <div className="flex items-center gap-4 bg-gradient-to-br from-purple-900/30 to-indigo-900/30 p-5 rounded-3xl border border-purple-500/30 shrink-0">
            <div className="p-3 rounded-2xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Award className="w-8 h-8" />
            </div>
            <div>
              <p className="text-xs font-bold text-purple-300 uppercase tracking-wider">
                Điểm Tổng kết AI
              </p>
              <p className="text-3xl font-black text-white mt-0.5">
                {overall !== undefined && overall !== null ? `${Math.round(overall)} / 100` : 'N/A'}
              </p>
              {evalReport?.recommendation && (
                <p className="text-[11px] font-bold text-emerald-400 mt-0.5">
                  Khuyến nghị: {evalReport.recommendation}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* 6 Dimension Score Breakdown */}
        {scoreMetrics.length > 0 && (
          <div className="pt-6 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-brand-400" />
              Chi tiết Thang điểm Đánh giá Đa chiều
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {scoreMetrics.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3 rounded-2xl bg-slate-800/40 border border-slate-800 text-center space-y-1"
                >
                  <p className="text-[11px] text-slate-400 font-medium truncate" title={m.label}>
                    {m.label}
                  </p>
                  <p className="text-lg font-extrabold text-white">
                    {Math.round(m.score!)}/100
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* AI Summary Feedback */}
        {(evalReport?.summary || session.aiFeedbackSummary) && (
          <div className="mt-6 space-y-2">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-purple-400" />
              Nhận xét Tổng thể từ AI Devie
            </h3>
            <div className="text-sm text-slate-300 bg-slate-800/40 p-4 rounded-2xl border border-slate-800 leading-relaxed">
              {evalReport?.summary || session.aiFeedbackSummary}
            </div>
          </div>
        )}
      </Card>

      {/* Transcript of Questions & Answers */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-brand-400" />
            Transcript Chi tiết Câu hỏi & Trả lời ({session.questions?.length || 0} câu)
          </h2>
          <span className="text-xs text-slate-400">
            Kèm bản ghi âm thanh và nhận xét chi tiết từng câu
          </span>
        </div>

        {!session.questions || session.questions.length === 0 ? (
          <Card className="py-12 text-center text-xs text-slate-400">
            Chưa có câu hỏi nào được ghi nhận trong phiên phỏng vấn này.
          </Card>
        ) : (
          <div className="space-y-4">
            {session.questions.map((q, idx) => {
              const qScore = q.score;
              return (
                <Card
                  key={q.id || idx}
                  className="space-y-4 bg-slate-900/60 border-slate-800 hover:border-slate-700 transition"
                >
                  {/* Top Bar of Card */}
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-xl text-xs font-bold bg-brand-500/15 text-brand-400 border border-brand-500/30">
                        Câu #{q.orderIndex ?? idx + 1}
                      </span>
                      {q.stage && (
                        <span className="text-xs text-slate-400 font-medium">
                          Giai đoạn: {q.stage}
                        </span>
                      )}
                    </div>

                    {qScore !== undefined && qScore !== null && (
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                          qScore >= 70
                            ? 'text-emerald-400 bg-emerald-950/40 border-emerald-800'
                            : qScore >= 50
                            ? 'text-amber-400 bg-amber-950/40 border-amber-800'
                            : 'text-rose-400 bg-rose-950/40 border-rose-800'
                        }`}
                      >
                        Điểm câu này: {Math.round(qScore)}/100
                      </span>
                    )}
                  </div>

                  {/* Question Content */}
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-400">Câu hỏi của AI Devie:</p>
                    <p className="text-sm font-semibold text-white leading-relaxed">
                      {q.content}
                    </p>
                  </div>

                  {/* Candidate Answer */}
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-400">Bản ghi câu trả lời của Ứng viên:</p>
                    <div className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-800 text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                      {q.answer || 'Ứng viên không có câu trả lời hoặc không ghi nhận được âm thanh.'}
                    </div>
                  </div>

                  {/* AI Feedback for Question */}
                  {q.feedback && (
                    <div className="p-3.5 rounded-2xl bg-purple-950/30 border border-purple-900/60 text-xs text-purple-300 space-y-1">
                      <div className="flex items-center gap-1.5 font-bold text-purple-200">
                        <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" />
                        Đánh giá của AI Devie cho câu này:
                      </div>
                      <p className="leading-relaxed">{q.feedback}</p>
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
