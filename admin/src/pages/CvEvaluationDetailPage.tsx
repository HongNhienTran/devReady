import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Loader2 } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { adminCvService } from '@/services/adminCvService';
import { AdminCvEvaluationDetail } from '@/types';

export const CvEvaluationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [evaluation, setEvaluation] = useState<AdminCvEvaluationDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    setIsLoading(true);
    adminCvService
      .getCvEvaluationDetail(id)
      .then((res) => {
        if (!mounted) return;
        if (res.data) {
          setEvaluation(res.data);
        } else {
          setErrorMsg('Không tìm thấy chi tiết lượt phân tích CV.');
        }
      })
      .catch(() => {
        if (mounted) setErrorMsg('Không thể tải chi tiết lượt phân tích CV.');
      })
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, [id]);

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
    <div className="max-w-6xl mx-auto space-y-5 animate-fadeIn pb-10">
      <div>
        <button
          type="button"
          onClick={() => navigate('/cv-evaluations/list')}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-blue-600 transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Quay lại danh sách phân tích CV</span>
        </button>
      </div>

      {isLoading ? (
        <Card className="p-16 text-center">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500 font-medium">Đang tải chi tiết báo cáo phân tích ATS...</p>
        </Card>
      ) : errorMsg || !evaluation ? (
        <Card className="p-10 text-center space-y-3">
          <p className="text-sm font-bold text-slate-800">{errorMsg || 'Không tìm thấy dữ liệu'}</p>
        </Card>
      ) : (
        <div className="space-y-5">
          {/* Header Card */}
          <Card className="p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl font-extrabold text-slate-900">{evaluation.candidateName}</h1>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
                    {evaluation.targetLevel || 'Fresher'}
                  </span>
                </div>
                <p className="text-sm text-slate-600">
                  {evaluation.candidateEmail}
                  {evaluation.candidatePhone ? ` · ${evaluation.candidatePhone}` : ''}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                  <span>
                    File CV: <strong className="text-slate-800">{evaluation.fileName}</strong>
                  </span>
                  <span>
                    Vị trí: <strong className="text-slate-800">{evaluation.targetPosition || 'N/A'}</strong>
                  </span>
                  <span>
                    Thời gian: <strong className="text-slate-800">{formatDate(evaluation.analyzedAt)}</strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="px-5 py-3 rounded-2xl bg-slate-50 border border-slate-200 text-center">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Điểm ATS Tổng thể
                  </p>
                  <p className="text-3xl font-extrabold text-blue-600 mt-0.5">
                    {(evaluation.score ?? 0).toFixed(1)}
                    <span className="text-sm font-bold text-slate-400"> / 100</span>
                  </p>
                </div>

                {evaluation.fileUrl && (
                  <a
                    href={evaluation.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Xem file CV gốc</span>
                  </a>
                )}
              </div>
            </div>
          </Card>

          {/* 6 Score Metrics */}
          <Card className="p-6 space-y-4">
            <h2 className="text-base font-extrabold text-slate-900">Chi tiết các chỉ số chấm điểm ATS</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {[
                {
                  label: 'Định dạng',
                  val: evaluation.formatScore !== undefined ? `${evaluation.formatScore.toFixed(0)}%` : 'N/A',
                  pct: evaluation.formatScore ?? 0,
                  color: 'bg-blue-600',
                },
                {
                  label: 'Kỹ năng',
                  val: evaluation.skillsScore !== undefined ? `${evaluation.skillsScore.toFixed(0)}%` : 'N/A',
                  pct: evaluation.skillsScore ?? 0,
                  color: 'bg-emerald-600',
                },
                {
                  label: 'Kinh nghiệm',
                  val: evaluation.experienceScore !== undefined ? `${evaluation.experienceScore.toFixed(0)}%` : 'N/A',
                  pct: evaluation.experienceScore ?? 0,
                  color: 'bg-indigo-600',
                },
                {
                  label: 'Tác động',
                  val: evaluation.impactScore !== undefined ? `${evaluation.impactScore.toFixed(0)}%` : 'N/A',
                  pct: evaluation.impactScore ?? 0,
                  color: 'bg-amber-500',
                },
                {
                  label: 'Khớp Tech Stack',
                  val: evaluation.techMatchPercentage !== undefined ? `${evaluation.techMatchPercentage.toFixed(0)}%` : 'N/A',
                  pct: evaluation.techMatchPercentage ?? 0,
                  color: 'bg-teal-600',
                },
                {
                  label: 'Tương đồng ngữ nghĩa',
                  val: evaluation.cosineScore !== undefined ? `${(evaluation.cosineScore * 100).toFixed(0)}%` : 'N/A',
                  pct: (evaluation.cosineScore ?? 0) * 100,
                  color: 'bg-slate-700',
                },
              ].map((m) => (
                <div key={m.label} className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <p className="text-xs font-semibold text-slate-600">{m.label}</p>
                  <p className="text-xl font-extrabold text-slate-900 mt-1">{m.val}</p>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full mt-2 overflow-hidden">
                    <div className={`${m.color} h-full rounded-full`} style={{ width: `${Math.min(100, m.pct)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Matched & Missing Skills */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-emerald-700 uppercase tracking-wider">
                Kỹ năng phù hợp ({evaluation.matchedSkillsList?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-2">
                {evaluation.matchedSkillsList && evaluation.matchedSkillsList.length > 0 ? (
                  evaluation.matchedSkillsList.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-slate-500 italic">Không có kỹ năng khớp</p>
                )}
              </div>
            </Card>

            <Card className="p-5 space-y-3">
              <h3 className="text-sm font-extrabold text-rose-700 uppercase tracking-wider">
                Kỹ năng còn thiếu ({evaluation.missingSkillsList?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-2">
                {evaluation.missingSkillsList && evaluation.missingSkillsList.length > 0 ? (
                  evaluation.missingSkillsList.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-lg text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200"
                    >
                      {skill}
                    </span>
                  ))
                ) : (
                  <p className="text-xs text-emerald-600 font-medium">
                    CV đã đáp ứng đầy đủ yêu cầu kỹ năng đề xuất!
                  </p>
                )}
              </div>
            </Card>
          </div>

          {/* Strengths, Weaknesses, Suggestions, Rewrites, Questions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {evaluation.strengths && (
              <Card className="p-5 space-y-2">
                <h3 className="text-sm font-extrabold text-emerald-700 uppercase tracking-wider">
                  Điểm mạnh nổi bật
                </h3>
                <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {evaluation.strengths}
                </div>
              </Card>
            )}

            {evaluation.weaknesses && (
              <Card className="p-5 space-y-2">
                <h3 className="text-sm font-extrabold text-amber-700 uppercase tracking-wider">
                  Điểm còn hạn chế / Cần lưu ý
                </h3>
                <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                  {evaluation.weaknesses}
                </div>
              </Card>
            )}
          </div>

          {evaluation.suggestions && (
            <Card className="p-5 space-y-2">
              <h3 className="text-sm font-extrabold text-blue-700 uppercase tracking-wider">
                Đề xuất &amp; Lời khuyên tối ưu CV
              </h3>
              <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {evaluation.suggestions}
              </div>
            </Card>
          )}

          {evaluation.bulletPointRewrites && (
            <Card className="p-5 space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                Gợi ý viết lại câu mô tả kinh nghiệm (STAR / XYZ)
              </h3>
              <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 p-4 rounded-xl border border-slate-200">
                {evaluation.bulletPointRewrites}
              </div>
            </Card>
          )}

          {evaluation.suggestedQuestions && (
            <Card className="p-5 space-y-2">
              <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wider">
                Bộ câu hỏi phỏng vấn đề xuất theo CV
              </h3>
              <div className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
                {evaluation.suggestedQuestions}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
