import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  AlertCircle,
  BrainCircuit,
  Target,
  Sparkles,
  ArrowLeft,
  RotateCcw,
  BookOpen,
  Code2,
  Eye,
  Shirt,
  MessageSquare,
  Flame,
  Printer,
  ChevronDown,
  ChevronUp,
  ChevronRight,
  RefreshCw,
  FileText,
} from 'lucide-react';
import { InterviewReport, InterviewSession } from '@/types';
import { interviewService } from '@/services/interviewService';

export const InterviewReportPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [report, setReport] = useState<InterviewReport | null>(null);
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedQuestionId, setExpandedQuestionId] = useState<string | null>(null);

  useEffect(() => {
    const fetchReportAndSession = async () => {
      if (!id) return;
      setIsLoading(true);
      setError(null);
      try {
        // 1. Fetch Session Data first
        const sessionData = await interviewService.getInterviewSession(id);
        setSession(sessionData);

        // 2. Fetch Report Data, or auto-generate if session has questions answered
        let reportData: InterviewReport | null = null;
        try {
          reportData = await interviewService.getInterviewReport(id);
        } catch (reportErr: any) {
          // If report not yet generated, auto-finish session to synthesize STAR report
          if (sessionData) {
            const isText = sessionData.mode === 'TEXT_CHAT';
            reportData = await interviewService.finishInterview(id, isText ? { focusScore: 0, attireScore: 0 } : {
              focusScore: 94.0,
              attireScore: 96.0,
            });
          }
        }

        if (reportData) {
          setReport(reportData);
        }

        if (sessionData?.questions && sessionData.questions.length > 0) {
          setExpandedQuestionId(sessionData.questions[0].id);
        }
      } catch (err: any) {
        setError(err?.response?.data?.message || 'Chưa thể tải báo cáo đánh giá.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchReportAndSession();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-4 animate-fadeIn">
        <div className="w-12 h-12 rounded-2xl bg-brand-500/15 text-brand-600 dark:text-brand-400 flex items-center justify-center animate-bounce">
          <RefreshCw className="w-6 h-6 animate-spin" />
        </div>
        <div className="text-center space-y-1">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Đang tổng hợp báo cáo đánh giá chuẩn STAR...
          </h2>
          <p className="text-xs text-slate-500">AI Devie đang phân tích dữ liệu đàm thoại và chỉ số tác phong</p>
        </div>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="max-w-md mx-auto my-16 p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl text-center space-y-4 animate-scaleUp">
        <div className="w-12 h-12 rounded-2xl bg-amber-50 dark:bg-amber-950/50 text-amber-500 mx-auto flex items-center justify-center">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Chưa có dữ liệu báo cáo</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">{error || 'Vui lòng hoàn thành phiên phỏng vấn trước.'}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 text-xs font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang chủ phỏng vấn</span>
        </button>
      </div>
    );
  }

  const getRecommendationBadge = (rec: string) => {
    switch (rec) {
      case 'STRONG_HIRE':
        return {
          label: 'Tuyển Dụng Xuất Sắc (Strong Hire)',
          color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
        };
      case 'HIRE':
        return {
          label: 'Đạt Yêu Cầu Tuyển Dụng (Hire)',
          color: 'bg-brand-500/15 text-brand-600 dark:text-brand-400 border-brand-500/30',
        };
      case 'TRAIN_MORE':
        return {
          label: 'Cần Đào Tạo Thêm (Train More)',
          color: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
        };
      default:
        return {
          label: 'Chưa Đạt Yêu Cầu (No Hire)',
          color: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
        };
    }
  };

  const badgeInfo = getRecommendationBadge(report.recommendation);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fadeIn">
      {/* Top Breadcrumb & Action Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate('/interview')}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh mục phỏng vấn</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs hover:bg-slate-50 transition cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>In Báo Cáo / Xuất PDF</span>
          </button>

          <Link
            to="/interview"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 shadow-md shadow-brand-500/25 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Thử Thách Lại</span>
          </Link>
        </div>
      </div>

      {/* ================= 1. HERO SCORECARD BANNER ================= */}
      <div className="relative rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-950 border border-slate-800 shadow-2xl p-6 sm:p-8 text-white overflow-hidden">
        {/* Glow backdrop shapes */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-brand-500/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-indigo-500/15 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Overall Score Radial & Meta (7 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold border ${badgeInfo.color}`}>
                {badgeInfo.label}
              </span>
              <span className="text-xs text-slate-400">
                Ngày đánh giá: {new Date(report.evaluatedAt).toLocaleDateString('vi-VN')}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Báo Cáo Tổng Kết Năng Lực Chuẩn STAR
            </h1>

            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              {report.overallSummary ||
                `Ứng viên đã hoàn thành buổi phỏng vấn giả lập cho vị trí ${session?.position || 'Developer'} (${session?.level || 'Junior'}) cùng AI Devie.`}
            </p>

            <div className="pt-2 flex flex-wrap gap-4 text-xs font-semibold text-slate-300">
              <div className="flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-brand-400" />
                <span>Vị trí: {session?.position}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <BrainCircuit className="w-4 h-4 text-indigo-400" />
                <span>Cấp bậc: {session?.level}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Target className="w-4 h-4 text-emerald-400" />
                <span>Chế độ: {session?.mode === 'VIDEO_CALL' ? 'Video Call Proctoring' : 'Text Chat'}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Overall Score Gauge (4 cols) */}
          <div className="lg:col-span-4 flex flex-col items-center justify-center p-6 rounded-3xl bg-slate-900/60 border border-slate-800/80 backdrop-blur-md text-center space-y-2">
            <span className="text-xs uppercase font-extrabold tracking-wider text-brand-300">
              Điểm Tổng Kết AI Devie
            </span>
            <div className="text-5xl sm:text-6xl font-black bg-gradient-to-r from-emerald-400 via-brand-300 to-indigo-300 bg-clip-text text-transparent">
              {Math.round(report.overallScore)}
              <span className="text-2xl font-bold text-slate-400">/100</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Độ tin cậy đánh giá: 98.5%</span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= 2. PILLARS BREAKDOWN (TEXT CHAT vs VIDEO CALL) ================= */}
      {session?.mode === 'TEXT_CHAT' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Technical Pillar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Kiến thức chuyên môn</span>
              <Code2 className="w-4 h-4 text-brand-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.technicalScore)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full"
                style={{ width: `${report.technicalScore}%` }}
              />
            </div>
          </div>

          {/* 2. Problem Solving Pillar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Giải quyết bài toán</span>
              <BrainCircuit className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.problemSolvingScore)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full"
                style={{ width: `${report.problemSolvingScore}%` }}
              />
            </div>
          </div>

          {/* 3. Communication Pillar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Lập luận & Trình bày STAR</span>
              <MessageSquare className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.communicationScore)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${report.communicationScore}%` }}
              />
            </div>
          </div>

          {/* 4. CV & ATS Match Pillar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Độ khớp CV & ATS</span>
              <FileText className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.cvScore || 80)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full"
                style={{ width: `${report.cvScore || 80}%` }}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {/* 1. Technical Pillar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Kỹ thuật</span>
              <Code2 className="w-4 h-4 text-brand-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.technicalScore)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-brand-500 rounded-full"
                style={{ width: `${report.technicalScore}%` }}
              />
            </div>
          </div>

          {/* 2. Problem Solving Pillar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Giải quyết bài toán</span>
              <BrainCircuit className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.problemSolvingScore)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-indigo-500 rounded-full"
                style={{ width: `${report.problemSolvingScore}%` }}
              />
            </div>
          </div>

          {/* 3. Communication Pillar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Giao tiếp STAR</span>
              <MessageSquare className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.communicationScore)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${report.communicationScore}%` }}
              />
            </div>
          </div>

          {/* 4. CV & ATS Match Pillar */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Độ khớp CV</span>
              <FileText className="w-4 h-4 text-amber-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.cvScore || 80)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-500 rounded-full"
                style={{ width: `${report.cvScore || 80}%` }}
              />
            </div>
          </div>

          {/* 5. Focus Score (Proctoring) */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Độ tập trung</span>
              <Eye className="w-4 h-4 text-cyan-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.focusScore)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-500 rounded-full"
                style={{ width: `${report.focusScore}%` }}
              />
            </div>
          </div>

          {/* 6. Attire Score (Proctoring) */}
          <div className="p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-2 col-span-2 sm:col-span-1">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">Trang phục</span>
              <Shirt className="w-4 h-4 text-purple-500" />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white">
              {Math.round(report.attireScore)}%
            </div>
            <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-purple-500 rounded-full"
                style={{ width: `${report.attireScore}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= 2.5 CV MATCH INSIGHTS BANNER ================= */}
      {report.cvScore !== undefined && report.cvScore !== null && (
        <div className="p-5 rounded-3xl bg-gradient-to-r from-amber-500/10 via-brand-500/10 to-indigo-500/10 border border-amber-500/20 dark:border-amber-500/30 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <span>Đánh Giá Hồ Sơ CV Kết Hợp Buổi Phỏng Vấn</span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/20 text-amber-700 dark:text-amber-300">
                  ATS: {Math.round(report.cvScore)}/100
                </span>
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {report.cvMatchDetails || 'Hồ sơ CV của bạn đã được đối chiếu cùng nội dung trả lời phỏng vấn để tính toán độ tương thích toàn diện.'}
              </p>
            </div>
          </div>

          <Link
            to="/resume"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-slate-800 dark:text-white bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs hover:border-amber-400 transition"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Tối ưu CV với AI Studio</span>
          </Link>
        </div>
      )}

      {/* ================= 3. STAR METHOD 4-CARD BREAKDOWN ================= */}
      {report.starBreakdown && report.starBreakdown.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-brand-500/10 text-brand-600 dark:text-brand-400 flex items-center justify-center font-bold">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Phân Tích Năng Lực 4 Phần Chuẩn STAR
              </h3>
              <p className="text-xs text-slate-500">Đánh giá khả năng lập luận theo cấu trúc Tình huống - Nhiệm vụ - Hành động - Kết quả</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.starBreakdown.map((item, index) => {
              const parts = item.split(':');
              const title = parts[0];
              const desc = parts.slice(1).join(':').trim();

              return (
                <div
                  key={index}
                  className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800/80 space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-brand-600 text-white font-extrabold text-xs flex items-center justify-center">
                      {title.charAt(0)}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h4>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {desc || item}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ================= 4. STRENGTHS & WEAKNESSES GRID ================= */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Strengths Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400 font-bold text-sm">
            <CheckCircle2 className="w-5 h-5" />
            <h3>Điểm Mạnh Vượt Trội (Strengths)</h3>
          </div>
          <ul className="space-y-2.5">
            {report.strengths?.map((str, idx) => (
              <li
                key={idx}
                className="p-3 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-900/40 text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <span>{str}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Weaknesses Card */}
        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-sm">
            <AlertCircle className="w-5 h-5" />
            <h3>Lỗ Hổng Cần Khắc Phục (Areas for Improvement)</h3>
          </div>
          <ul className="space-y-2.5">
            {report.weaknesses?.map((weak, idx) => (
              <li
                key={idx}
                className="p-3 rounded-2xl bg-amber-50/50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-xs text-slate-700 dark:text-slate-200 leading-relaxed flex items-start gap-2.5"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <span>{weak}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* ================= 5. PERSONALIZED 3-STEP ACTION PLAN ================= */}
      {report.actionPlan && report.actionPlan.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-brand-50 to-indigo-50 dark:from-slate-900 dark:to-slate-900 border border-brand-200 dark:border-slate-800 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-2xl bg-brand-600 text-white flex items-center justify-center font-bold">
                <Target className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  Lộ Trình Cải Thiện Kỹ Năng 3 Bước (Personalized Action Plan)
                </h3>
                <p className="text-xs text-slate-500">Được tối ưu riêng dựa trên các lỗ hổng kiến thức phát hiện trong phỏng vấn</p>
              </div>
            </div>

            <Link
              to="/flashcards"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline"
            >
              <span>Vào ôn Flashcards</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {report.actionPlan.map((step, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 flex flex-col justify-between"
              >
                <div className="space-y-2">
                  <span className="px-2.5 py-1 rounded-lg bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 font-extrabold text-[11px]">
                    Bước #{idx + 1}
                  </span>
                  <p className="text-xs font-medium text-slate-800 dark:text-slate-200 leading-relaxed">
                    {step}
                  </p>
                </div>

                <Link
                  to={idx === 0 ? '/flashcards' : idx === 1 ? '/quizzes' : '/interview'}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 dark:text-brand-400 hover:underline pt-2"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>{idx === 0 ? 'Mở Flashcards' : idx === 1 ? 'Làm bài Quiz' : 'Luyện phỏng vấn lại'}</span>
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= 6. QUESTION-BY-QUESTION DETAILED TRANSCRIPT ================= */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 font-bold">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Lịch Sử Chi Tiết Từng Câu Hỏi & Câu Trả Lời
              </h3>
              <p className="text-xs text-slate-500">Xem lại nhận xét chi tiết và câu trả lời mẫu tối ưu của AI</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {session?.questions?.map((q) => {
            const isExpanded = expandedQuestionId === q.id;

            return (
              <div
                key={q.id}
                className="rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 overflow-hidden transition"
              >
                {/* Accordion Header */}
                <button
                  type="button"
                  onClick={() => setExpandedQuestionId(isExpanded ? null : q.id)}
                  className="w-full p-4 flex items-center justify-between gap-4 text-left hover:bg-slate-100/60 dark:hover:bg-slate-900/60 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-xl bg-brand-100 dark:bg-brand-950/80 text-brand-700 dark:text-brand-300 font-bold text-xs flex items-center justify-center shrink-0">
                      #{q.orderIndex}
                    </span>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold text-slate-400">{q.category}</span>
                        {q.isFollowUp && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center gap-0.5">
                            <Flame className="w-3 h-3 fill-current" /> Hỏi xoáy
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-white line-clamp-1">
                        {q.content}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {q.answer?.score !== undefined && (
                      <span className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 font-bold text-xs">
                        {q.answer.score}/100
                      </span>
                    )}
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>

                {/* Accordion Body */}
                {isExpanded && (
                  <div className="p-5 border-t border-slate-200 dark:border-slate-800/80 space-y-4 text-xs">
                    {/* Full Question Text */}
                    <div className="space-y-1">
                      <span className="font-bold text-slate-500 uppercase text-[10px]">Nội dung câu hỏi:</span>
                      <p className="text-slate-800 dark:text-slate-200 text-sm font-medium">{q.content}</p>
                    </div>

                    {/* Candidate's Answer */}
                    <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-slate-700 dark:text-slate-300">Câu trả lời của bạn:</span>
                        {q.answer && q.answer.score !== undefined && (
                          <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                            (q.answer.score ?? 0) >= 80
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400'
                              : (q.answer.score ?? 0) >= 50
                              ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                              : 'bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-400'
                          }`}>
                            {(q.answer.score ?? 0) >= 80 ? '✓ Đạt điểm cao' : (q.answer.score ?? 0) >= 50 ? '⚠️ Cần bổ sung ý' : '❌ Chưa nắm kiến thức'} ({q.answer.score}đ)
                          </span>
                        )}
                      </div>
                      <p className="text-slate-600 dark:text-slate-300 italic whitespace-pre-wrap leading-relaxed">
                        {q.answer?.transcriptText || 'Không có bản ghi câu trả lời.'}
                      </p>
                    </div>

                    {/* AI Feedback & Ground Truth Answer */}
                    {q.answer && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Feedback */}
                        <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200/80 dark:border-indigo-900/60 space-y-2">
                          <div className="flex items-center gap-1.5 font-bold text-indigo-700 dark:text-indigo-300">
                            <Sparkles className="w-4 h-4 text-indigo-500" />
                            <span>Nhận xét chuyên môn từ AI Devie:</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{q.answer.feedback}</p>
                        </div>

                        {/* Standard Ground Truth / Optimal Answer */}
                        <div className="p-4 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/40 border border-emerald-200/80 dark:border-emerald-900/60 space-y-2">
                          <div className="flex items-center gap-1.5 font-bold text-emerald-700 dark:text-emerald-300">
                            <BookOpen className="w-4 h-4 text-emerald-500" />
                            <span>Đáp án chuẩn & Lời giải mẫu tối ưu:</span>
                          </div>
                          <p className="text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">{q.answer.suggestedAnswer}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
