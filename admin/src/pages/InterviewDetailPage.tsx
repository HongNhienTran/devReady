import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronRight,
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
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { adminInterviewService } from '@/services/adminInterviewService';
import { AdminInterviewDetail } from '@/types';

interface NavigationState {
  from?: string;
  candidateId?: string;
  candidateName?: string;
}

export const InterviewDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const navState = location.state as NavigationState | undefined;
  const fromCandidate = navState?.from === 'candidate';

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

  const candidateId = navState?.candidateId || session?.candidateId;
  const candidateName = navState?.candidateName || session?.candidateName;

  const handleBack = () => {
    if (fromCandidate) {
      if (candidateId) {
        navigate(`/candidates/${candidateId}`);
      } else {
        navigate('/candidates');
      }
    } else {
      navigate('/interviews');
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-28 space-y-3">
        <span className="w-10 h-10 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="text-sm font-semibold text-slate-600">Đang tải transcript phiên phỏng vấn...</p>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-4 bg-white rounded-2xl border border-slate-200 p-8 shadow-xs">
        <div className="p-4 rounded-2xl bg-amber-50 w-16 h-16 mx-auto flex items-center justify-center text-amber-600 border border-amber-200">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-base font-bold text-slate-900">Không tìm thấy thông tin phiên phỏng vấn</h2>
          <p className="text-xs text-slate-600">
            Phiên này có thể đã bị xóa hoặc đường dẫn truy cập không còn chính xác.
          </p>
        </div>
        <Button variant="primary" onClick={handleBack} className="w-full">
          {fromCandidate ? 'Quay lại hồ sơ ứng viên' : 'Quay lại danh sách phiên phỏng vấn'}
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

  const renderStatusBadge = () => {
    const map: Record<string, { label: string; variant: 'success' | 'warning' | 'info' | 'danger' | 'neutral' }> = {
      COMPLETED: { label: 'Hoàn thành đánh giá', variant: 'success' },
      IN_PROGRESS: { label: 'Đang diễn ra', variant: 'info' },
      INITIALIZED: { label: 'Chờ bắt đầu', variant: 'warning' },
      CANCELLED: { label: 'Đã hủy', variant: 'danger' },
    };
    const conf = (session && map[session.status]) || { label: session?.status || 'N/A', variant: 'neutral' };
    return <Badge variant={conf.variant}>{conf.label}</Badge>;
  };

  return (
    <div className="space-y-6 pb-12 animate-fadeIn font-sans">
      {/* Navigation & Header: Điều hướng thông minh theo ngữ cảnh */}
      {fromCandidate ? (
        /* Khi đi từ trang Ứng viên: Bỏ breadcrumb ở trên, hiện nút quay lại hồ sơ ứng viên ở dưới + Badge trạng thái */
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-2 self-start px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/40 text-xs sm:text-sm font-bold text-slate-700 hover:text-blue-700 transition shadow-xs group cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform text-slate-500 group-hover:text-blue-600" />
            <span>Quay lại hồ sơ ứng viên{candidateName ? ` (${candidateName})` : ''}</span>
          </button>
          <div>{renderStatusBadge()}</div>
        </div>
      ) : (
        /* Khi đi từ trang Phỏng vấn: Hiện breadcrumb ở trên + Badge trạng thái, bỏ nút quay lại ở dưới */
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm font-medium text-slate-500">
            <span
              onClick={() => navigate('/interviews')}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              devReady
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span
              onClick={() => navigate('/interviews')}
              className="hover:text-blue-600 transition-colors cursor-pointer"
            >
              Quản lý Phỏng vấn
            </span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="font-bold text-slate-900">Chi tiết Phiên phỏng vấn</span>
          </nav>
          <div>{renderStatusBadge()}</div>
        </div>
      )}

      {/* STYLE 1 (DARK ANCHOR): Hero Summary Card - High Contrast, Deep Slate & Purple Accent */}
      <section className="bg-slate-900 text-white rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 pb-6 border-b border-slate-800">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/40">
                {session.position}
              </span>
              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">
                {session.targetLevel || 'INTERN'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-xs font-medium text-slate-300 bg-slate-800/80 border border-slate-700">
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

            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Báo cáo Phỏng vấn: {session.candidateName || 'Ứng viên'}
            </h1>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs text-slate-300 font-medium">
              <span>
                <strong className="text-white">Email:</strong> {session.candidateEmail}
              </span>
              <span className="hidden sm:inline text-slate-600">|</span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-purple-400" />
                <strong className="text-white">Thời lượng:</strong> {formatDuration(session.durationSeconds)}
              </span>
              <span className="hidden sm:inline text-slate-600">|</span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-purple-400" />
                <strong className="text-white">Khởi tạo:</strong>{' '}
                {session.createdAt ? new Date(session.createdAt).toLocaleDateString('vi-VN') : 'N/A'}
              </span>
            </div>
          </div>

          {/* Overall Score Badge */}
          <div className="flex items-center gap-4 bg-gradient-to-br from-purple-900/40 via-indigo-900/30 to-slate-900 p-5 rounded-2xl border border-purple-500/40 shrink-0 shadow-sm">
            <div className="p-3 rounded-xl bg-purple-600/30 text-purple-300 border border-purple-500/40 shadow-xs">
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
                <p className="text-xs font-bold text-emerald-400 mt-0.5">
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
              <BarChart3 className="w-4 h-4 text-purple-400" />
              Chi tiết Thang điểm Đánh giá Đa chiều
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {scoreMetrics.map((m, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-slate-800/90 border border-slate-700/80 text-center space-y-1 hover:border-purple-500/40 transition"
                >
                  <p className="text-[11px] text-slate-300 font-medium truncate" title={m.label}>
                    {m.label}
                  </p>
                  <p className="text-lg font-black text-white">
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
            <div className="text-sm text-slate-200 bg-slate-800/90 p-4.5 rounded-xl border border-slate-700/80 leading-relaxed font-normal">
              {evalReport?.summary || session.aiFeedbackSummary}
            </div>
          </div>
        )}
      </section>

      {/* STYLE 2 (STRUCTURED CARDS WITH VIBRANT CONTRAST): Transcript Questions & Answers */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
          <h2 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-blue-600" />
            Transcript Chi tiết Câu hỏi & Trả lời ({session.questions?.length || 0} câu)
          </h2>
          <span className="text-xs text-slate-500 font-medium">
            Kèm bản ghi âm thanh và nhận xét chi tiết từng câu
          </span>
        </div>

        {!session.questions || session.questions.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-500 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            Chưa có câu hỏi nào được ghi nhận trong phiên phỏng vấn này.
          </div>
        ) : (
          <div className="space-y-4">
            {session.questions.map((q, idx) => {
              const qScore = q.score;
              return (
                <div
                  key={q.id || idx}
                  className="space-y-4 bg-white border border-slate-200 hover:border-blue-300 shadow-xs transition p-6 rounded-2xl"
                >
                  {/* Top Bar of Card: Dark number badge + stage + score */}
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                    <div className="flex items-center gap-2.5">
                      <span className="px-3 py-1 rounded-lg text-xs font-black bg-slate-900 text-white shadow-2xs">
                        Câu #{q.orderIndex ?? idx + 1}
                      </span>
                      {q.stage && (
                        <span className="px-2.5 py-0.5 rounded-md text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                          {q.stage}
                        </span>
                      )}
                    </div>

                    {qScore !== undefined && qScore !== null && (
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-lg border ${
                          qScore >= 70
                            ? 'text-emerald-800 bg-emerald-50 border-emerald-300'
                            : qScore >= 50
                            ? 'text-amber-800 bg-amber-50 border-amber-300'
                            : 'text-rose-800 bg-rose-50 border-rose-300'
                        }`}
                      >
                        Điểm câu này: {Math.round(qScore)}/100
                      </span>
                    )}
                  </div>

                  {/* Question Content - Blue highlighted card block for maximum contrast */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-blue-700">
                      Câu hỏi của AI Devie:
                    </p>
                    <div className="p-4 rounded-xl bg-blue-50/60 border border-blue-200 text-sm font-bold text-slate-900 leading-relaxed">
                      {q.content}
                    </div>
                  </div>

                  {/* Candidate Answer - Clean Slate Card Box */}
                  <div className="space-y-1.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
                      Bản ghi câu trả lời của Ứng viên:
                    </p>
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-800 leading-relaxed whitespace-pre-line font-normal">
                      {q.answer || 'Ứng viên không có câu trả lời hoặc không ghi nhận được âm thanh.'}
                    </div>
                  </div>

                  {/* AI Feedback - Purple accented evaluation box */}
                  {q.feedback && (
                    <div className="p-4 rounded-xl bg-purple-50/70 border border-purple-200 text-xs text-purple-900 space-y-1.5">
                      <div className="flex items-center gap-1.5 font-bold text-purple-950">
                        <CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" />
                        <span>Đánh giá của AI Devie cho câu này:</span>
                      </div>
                      <p className="leading-relaxed font-normal">{q.feedback}</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
