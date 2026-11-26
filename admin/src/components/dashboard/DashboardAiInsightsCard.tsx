import React, { useEffect, useState } from 'react';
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
    className: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FCA5A5]',
  },
  MEDIUM: {
    label: 'Cần bổ sung',
    className: 'bg-[#FEF3C7] text-[#B45309] border-[#FCD34D]',
  },
  LOW: {
    label: 'Đủ phủ',
    className: 'bg-[#DCFCE7] text-[#15803D] border-[#86EFAC]',
  },
};

export const DashboardAiInsightsCard: React.FC = () => {
  const [insights, setInsights] = useState<AdminAiInsightsResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInsights = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await adminAiService.getInsights();
      setInsights(res.data);
    } catch {
      setError('Không thể tải phân tích AI lúc này.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <Card className="p-6 border-[#84AED1] bg-white">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div className="flex items-center gap-2.5">
          <Sparkles className="w-5 h-5 text-[#1769AA] shrink-0" />
          <h2 className="text-[18px] font-bold text-[#152B43]">
            AI Phân Tích Hệ Thống &amp; Radar Thiếu Hụt Học Liệu
          </h2>
          {insights && (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold bg-[#E8F4FD] text-[#1769AA] border border-[#B5D6F0]">
              {insights.aiGenerated ? 'AI Executive Summary' : 'Thống kê hệ thống'}
            </span>
          )}
        </div>

        <Button
          type="button"
          variant="ocean-outline"
          size="sm"
          onClick={fetchInsights}
          disabled={isLoading}
          leftIcon={
            <RefreshCw
              className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`}
            />
          }
          className="self-start sm:self-auto"
        >
          Phân tích lại
        </Button>
      </div>

      {isLoading && !insights ? (
        <div className="py-10 flex items-center justify-center gap-2.5 text-[#40566D] text-[14px]">
          <Loader2 className="w-5 h-5 text-[#1769AA] animate-spin" />
          <span>Đang tổng hợp xu hướng CV, phỏng vấn và độ phủ học liệu...</span>
        </div>
      ) : error ? (
        <div className="py-6 px-4 rounded-xl bg-[#FFF5D6] border border-[#DC4C4C]/30 text-[#B91C1C] text-[14px] flex items-center gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      ) : insights ? (
        <div className="space-y-6">
          {/* Executive Summary Bullets */}
          {insights.executiveSummary?.length > 0 && (
            <div className="rounded-xl bg-[#F4F9FD] border border-[#CFE2F3] p-4">
              <div className="text-[13px] font-bold uppercase tracking-wide text-[#1769AA] mb-2.5">
                Nhận định điều hành
              </div>
              <ul className="space-y-2">
                {insights.executiveSummary.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-[14px] text-[#152B43] leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#1769AA] mt-1 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Skill / Content Gap Radar Table */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-[15px] font-bold text-[#152B43]">
                Kỹ năng ứng viên hay thiếu trên CV vs Độ phủ học liệu hiện có
              </h3>
              <Link
                to="/knowledge/questions/new"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1769AA] hover:underline"
              >
                <Plus className="w-4 h-4" />
                Thêm câu hỏi mới
              </Link>
            </div>

            {insights.skillGaps?.length > 0 ? (
              <div className="overflow-x-auto border border-[#D8E7F3] rounded-xl">
                <table className="w-full text-left border-collapse text-[13.5px]">
                  <thead>
                    <tr className="bg-[#F4F9FD] text-[#40566D] border-b border-[#D8E7F3]">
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
                  <tbody className="divide-y divide-[#EAF2F8]">
                    {insights.skillGaps.map((gap) => {
                      const badge =
                        SEVERITY_BADGE[gap.severity] || SEVERITY_BADGE.MEDIUM;
                      return (
                        <tr key={gap.skillName} className="hover:bg-[#F9FCFF]">
                          <td className="py-2.5 px-3.5 font-semibold text-[#152B43]">
                            {gap.skillName}
                          </td>
                          <td className="py-2.5 px-3 text-center font-semibold text-[#B91C1C]">
                            {gap.cvMissingCount}
                          </td>
                          <td className="py-2.5 px-3 text-center text-[#152B43]">
                            {gap.questionBankCount}
                          </td>
                          <td className="py-2.5 px-3 text-center text-[#152B43]">
                            {gap.flashcardCount}
                          </td>
                          <td className="py-2.5 px-3 text-center text-[#152B43]">
                            {gap.quizCount}
                          </td>
                          <td className="py-2.5 px-3">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11.5px] font-semibold border ${badge.className}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                          <td className="py-2.5 px-3.5 text-[#40566D]">
                            {gap.recommendation}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="text-[13.5px] text-[#5B7086] py-4 text-center border border-dashed border-[#CFE2F3] rounded-xl">
                Chưa ghi nhận dữ liệu thiếu hụt kỹ năng từ CV.
              </div>
            )}
          </div>
        </div>
      ) : null}
    </Card>
  );
};
