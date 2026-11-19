import React from 'react';
import {
  FileText,
  Mail,
  Phone,
  Calendar,
  CheckCircle2,
  XCircle,
  TrendingUp,
  AlertTriangle,
  Lightbulb,
  Sparkles,
  HelpCircle,
  ExternalLink,
  Award,
  Layers,
  BarChart2
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { AdminCvEvaluationDetail } from '@/types';

interface CvEvaluationDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  evaluation: AdminCvEvaluationDetail | null;
  isLoading?: boolean;
}

export const CvEvaluationDetailModal: React.FC<CvEvaluationDetailModalProps> = ({
  isOpen,
  onClose,
  evaluation,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return 'N/A';
    try {
      return new Date(dateStr).toLocaleString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="3xl">
      {isLoading || !evaluation ? (
        <div className="py-16 text-center space-y-3">
          <span className="w-8 h-8 inline-block border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-slate-500 font-medium">Đang tải chi tiết báo cáo phân tích ATS...</p>
        </div>
      ) : (
        <div className="space-y-6 max-h-[80vh] overflow-y-auto pr-1 -mr-1">
          {/* Header Profile & Overall Score banner */}
          <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 rounded-2xl p-5 text-white shadow-md relative overflow-hidden">
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-13 h-13 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white text-xl font-extrabold shrink-0 shadow-inner">
                  {evaluation.candidateAvatar ? (
                    <img
                      src={evaluation.candidateAvatar}
                      alt={evaluation.candidateName}
                      className="w-full h-full object-cover rounded-2xl"
                    />
                  ) : (
                    evaluation.candidateName?.charAt(0).toUpperCase() || 'U'
                  )}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-lg font-bold">{evaluation.candidateName}</h2>
                    <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/20 border border-white/30 text-white">
                      {evaluation.targetLevel || 'Fresher'}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-blue-100 mt-1 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5" />
                      {evaluation.candidateEmail}
                    </span>
                    {evaluation.candidatePhone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {evaluation.candidatePhone}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Overall Score Badge */}
              <div className="bg-white/15 backdrop-blur-md rounded-xl p-3 border border-white/20 flex items-center gap-3 shrink-0">
                <Award className="w-7 h-7 text-amber-300" />
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-blue-100">Điểm ATS Tổng thể</p>
                  <p className="text-2xl font-black">
                    {(evaluation.score ?? 0).toFixed(1)}
                    <span className="text-xs font-normal text-blue-200"> / 100</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Target info pills */}
            <div className="mt-4 pt-3 border-t border-white/15 flex flex-wrap items-center gap-3 text-xs text-blue-100">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-blue-200" />
                File CV: <strong className="text-white font-medium">{evaluation.fileName}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-blue-200" />
                Vị trí mục tiêu: <strong className="text-white font-medium">{evaluation.targetPosition || 'N/A'}</strong>
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-blue-200" />
                Thời gian chấm: <strong className="text-white font-medium">{formatDate(evaluation.analyzedAt)}</strong>
              </span>
            </div>
          </div>

          {/* Detailed Score Matrix Grid */}
          <div>
            <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <BarChart2 className="w-4 h-4 text-blue-600" />
              Chi tiết các chỉ số chấm điểm ATS
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Định dạng (Format)</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {evaluation.formatScore !== undefined ? `${evaluation.formatScore.toFixed(0)}%` : 'N/A'}
                </p>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-blue-600 h-full rounded-full"
                    style={{ width: `${Math.min(100, evaluation.formatScore ?? 0)}%` }}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Kỹ năng (Skills)</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {evaluation.skillsScore !== undefined ? `${evaluation.skillsScore.toFixed(0)}%` : 'N/A'}
                </p>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-emerald-600 h-full rounded-full"
                    style={{ width: `${Math.min(100, evaluation.skillsScore ?? 0)}%` }}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Kinh nghiệm (Exp)</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {evaluation.experienceScore !== undefined ? `${evaluation.experienceScore.toFixed(0)}%` : 'N/A'}
                </p>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-purple-600 h-full rounded-full"
                    style={{ width: `${Math.min(100, evaluation.experienceScore ?? 0)}%` }}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Mức độ tác động</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {evaluation.impactScore !== undefined ? `${evaluation.impactScore.toFixed(0)}%` : 'N/A'}
                </p>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-amber-600 h-full rounded-full"
                    style={{ width: `${Math.min(100, evaluation.impactScore ?? 0)}%` }}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Khớp Tech Stack</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {evaluation.techMatchPercentage !== undefined ? `${evaluation.techMatchPercentage.toFixed(0)}%` : 'N/A'}
                </p>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-teal-600 h-full rounded-full"
                    style={{ width: `${Math.min(100, evaluation.techMatchPercentage ?? 0)}%` }}
                  />
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                <p className="text-[11px] font-semibold text-slate-500">Độ tương đồng ngữ nghĩa</p>
                <p className="text-lg font-bold text-slate-900 mt-0.5">
                  {evaluation.cosineScore !== undefined ? `${(evaluation.cosineScore * 100).toFixed(0)}%` : 'N/A'}
                </p>
                <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                  <div
                    className="bg-indigo-600 h-full rounded-full"
                    style={{ width: `${Math.min(100, (evaluation.cosineScore ?? 0) * 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Matched & Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Matched Skills */}
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200">
              <div className="flex items-center gap-2 mb-2.5 text-emerald-800 font-bold text-xs uppercase tracking-wider">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Kỹ năng phù hợp ({evaluation.matchedSkillsList?.length || 0})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {evaluation.matchedSkillsList && evaluation.matchedSkillsList.length > 0 ? (
                  evaluation.matchedSkillsList.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-emerald-700 border border-emerald-300 shadow-2xs"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic">Không có kỹ năng khớp</p>
                )}
              </div>
            </div>

            {/* Missing Skills */}
            <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-200">
              <div className="flex items-center gap-2 mb-2.5 text-rose-800 font-bold text-xs uppercase tracking-wider">
                <XCircle className="w-4 h-4 text-rose-600" />
                Kỹ năng còn thiếu ({evaluation.missingSkillsList?.length || 0})
              </div>
              <div className="flex flex-wrap gap-1.5">
                {evaluation.missingSkillsList && evaluation.missingSkillsList.length > 0 ? (
                  evaluation.missingSkillsList.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white text-rose-700 border border-rose-300 shadow-2xs"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-emerald-600 font-medium">CV đã đáp ứng đầy đủ yêu cầu kỹ năng đề xuất!</p>
                )}
              </div>
            </div>
          </div>

          {/* AI Comprehensive Analysis: Strengths, Weaknesses, Suggestions */}
          <div className="space-y-4">
            {/* Strengths */}
            {evaluation.strengths && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="text-xs font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  Điểm mạnh nổi bật của ứng viên
                </h4>
                <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed pl-1">
                  {evaluation.strengths}
                </div>
              </div>
            )}

            {/* Weaknesses */}
            {evaluation.weaknesses && (
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <h4 className="text-xs font-bold text-amber-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4" />
                  Điểm còn hạn chế / Cần lưu ý
                </h4>
                <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed pl-1">
                  {evaluation.weaknesses}
                </div>
              </div>
            )}

            {/* Suggestions */}
            {evaluation.suggestions && (
              <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-200">
                <h4 className="text-xs font-bold text-blue-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4" />
                  Đề xuất & Lời khuyên tối ưu CV
                </h4>
                <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed pl-1">
                  {evaluation.suggestions}
                </div>
              </div>
            )}

            {/* Bullet Point Rewrites */}
            {evaluation.bulletPointRewrites && (
              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200">
                <h4 className="text-xs font-bold text-purple-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4" />
                  Gợi ý viết lại câu mô tả kinh nghiệm (STAR / XYZ Formula)
                </h4>
                <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed pl-1 font-mono bg-white p-3 rounded-xl border border-purple-100">
                  {evaluation.bulletPointRewrites}
                </div>
              </div>
            )}

            {/* Suggested Interview Questions */}
            {evaluation.suggestedQuestions && (
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-200">
                <h4 className="text-xs font-bold text-indigo-700 uppercase tracking-wider flex items-center gap-2 mb-2">
                  <HelpCircle className="w-4 h-4" />
                  Bộ câu hỏi phỏng vấn đề xuất theo CV
                </h4>
                <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed pl-1">
                  {evaluation.suggestedQuestions}
                </div>
              </div>
            )}
          </div>

          {/* Footer Action */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              ID Lượt chấm: <code className="text-slate-700 bg-slate-100 px-1.5 py-0.5 rounded">{evaluation.id}</code>
            </div>

            <div className="flex items-center gap-2">
              {evaluation.fileUrl && (
                <a
                  href={evaluation.fileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Xem file CV gốc
                </a>
              )}
              <Button variant="secondary" size="sm" onClick={onClose} className="h-8 text-xs">
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
