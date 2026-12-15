import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Loader2,
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  adminAiService,
  AdminAiInsightsResponse,
  SkillGapItem,
} from '@/services/adminAiService';

const SEVERITY_BADGE: Record<
  SkillGapItem['severity'],
  { label: string; className: string }
> = {
  HIGH: {
    label: 'Thiếu hụt cao',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  MEDIUM: {
    label: 'Cần bổ sung',
    className: 'bg-amber-50 text-amber-700 border-amber-200',
  },
  LOW: {
    label: 'Đủ phủ',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
};

const AI_INSIGHTS_CACHE_KEY = 'devready_admin_ai_insights_cache';

export const DashboardAiInsightsCard: React.FC = () => {
  const [insights, setInsights] = useState<AdminAiInsightsResponse | null>(() => {
    try {
      const raw = sessionStorage.getItem(AI_INSIGHTS_CACHE_KEY);
      return raw ? (JSON.parse(raw) as AdminAiInsightsResponse) : null;
    } catch {
      return null;
    }
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminAiService.getInsights();
      setInsights(res.data);
      try {
        sessionStorage.setItem(AI_INSIGHTS_CACHE_KEY, JSON.stringify(res.data));
      } catch {
        // ignore storage errors
      }
    } catch {
      setError('Không thể tải phân tích AI lúc này.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="p-6 border-slate-200/90 bg-white">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-brand-600 shrink-0" />
          <h2 className="text-lg font-bold text-slate-900">
            AI Phân Tích Hệ Thống &amp; Radar Thiếu Hụt Học Liệu
          </h2>
          {insights && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-brand-50 text-brand-700 border border-brand-200">
              {insights.aiGenerated ? 'AI Executive Summary' : 'Thống kê hệ thống'}
            </span>
          )}
        </div>

        <Button
          type="button"
          variant={insights ? 'secondary' : 'primary'}
          size="sm"
          onClick={fetchInsights}
          disabled={isLoading}
          leftIcon={
            insights ? (
              <RefreshCw
                className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
              />
            ) : (
              <Sparkles className="w-4 h-4" />
            )
          }
          className="self-start sm:self-auto"
        >
          {isLoading ? 'Đang phân tích...' : insights ? 'Phân tích lại' : 'Phân tích ngay'}
        </Button>
      </div>

      {isLoading && !insights ? (
        <div className="py-10 flex items-center justify-center gap-2.5 text-slate-600 text-sm">
          <Loader2 className="w-5 h-5 text-brand-600 animate-spin" />
          <span>Đang tổng hợp xu hướng CV, phỏng vấn và độ phủ học liệu...</span>
        </div>
      ) : error ? (
        <div className="py-6 px-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : !insights ? (
        <div className="py-8 px-4 rounded-xl bg-slate-50/80 border border-dashed border-slate-200 text-center">
          <p className="text-sm font-medium text-slate-700">
            Chưa chạy phân tích AI trong phiên làm việc này.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Bấm <span className="font-semibold text-brand-600">Phân tích ngay</span> khi bạn cần AI tổng hợp xu hướng CV, phỏng vấn và radar thiếu hụt học liệu.
          </p>
        </div>
      ) : insights ? (
        <div className="space-y-6">
          {/* Executive Summary Bullets */}
          {insights.executiveSummary?.length > 0 && (
            <div className="rounded-xl bg-brand-50/60 border border-brand-100 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-brand-700 mb-2.5">
                Nhận định điều hành
              </div>
              <ul className="space-y-2">
                {insights.executiveSummary.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-800 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-brand-600 mt-1 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skill / Content Gap Radar Table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-bold text-slate-800">
                Kỹ năng ứng viên hay thiếu trên CV vs Độ phủ học liệu hiện có
              </h3>
              <Link
                to="/knowledge/questions/new"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:underline"
              >
                <Plus className="w-4 h-4" />
                Thêm câu hỏi mới
              </Link>
            </div>

            {insights.skillGaps?.length > 0 ? (
              <div className="overflow-x-auto border border-slate-200 rounded-xl">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 border-b border-slate-200">
                      <th className="py-2.5 px-3.5 font-semibold">Kỹ năng</th>
                      <th className="py-2.5 px-3 text-center font-semibold">
                        CV thiếu
                      </th>
                      <th className="py-2.5 px-3 text-center font-semibold">
                        Câu hỏi PV
                      </th>
                      <th className="py-2.5 px-3 text-center font-semibold">
                        Flashcard
                      </th>
                      <th className="py-2.5 px-3 text-center font-semibold">
                        Quiz
                      </th>
                      <th className="py-2.5 px-3 font-semibold">Mức độ</th>
                      <th className="py-2.5 px-3.5 font-semibold">Đề xuất</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {insights.skillGaps.map((gap) => {
                      const badge =
                        SEVERITY_BADGE[gap.severity] || SEVERITY_BADGE.MEDIUM;
                      return (
                        <tr key={gap.skillName} className="hover:bg-slate-50/70">
                          <td className="py-2.5 px-3.5 font-semibold text-slate-900">
                            {gap.skillName}
                          </td>
                          <td className="py-2.5 px-3 text-center font-semibold text-rose-600">
                            {gap.cvMissingCount}
                          </td>
                          <td className="py-2.5 px-3 text-center text-slate-700">
                            {gap.questionBankCount}
                          </td>
                          <td className="py-2.5 px-3 text-center text-slate-700">
                            {gap.flashcardCount}
                          </td>
                          <td className="py-2.5 px-3 text-center text-slate-700">
                            {gap.quizCount}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-2.5 px-3.5 text-slate-600">
                            {gap.recommendation}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-sm text-slate-500 py-4 text-center border border-dashed border-slate-200 rounded-xl">
                Chưa ghi nhận dữ liệu thiếu hụt kỹ năng từ CV.
              </div>
            )}
          </div>
        </div>
      ) : null}
    </Card>
  );
};
