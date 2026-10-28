import React from 'react';
import { Card } from '@/components/ui/Card';
import { DashboardStats } from '@/types';
import { AlertCircle, TrendingDown } from 'lucide-react';

interface DashboardRoleAndCompetencySectionProps {
  stats: DashboardStats | null;
}

export const DashboardRoleAndCompetencySection: React.FC<DashboardRoleAndCompetencySectionProps> = ({
  stats,
}) => {
  const positionDistribution = stats?.positionDistribution ?? [];
  const competencyScores = stats?.competencyScores ?? [];
  const totalAssessed = stats?.totalAssessedSessions ?? 0;
  const totalInterviews = stats?.totalInterviews ?? 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Role Distribution Chart (6 cols) */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4">
        <div className="border-b border-slate-100 pb-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              Phân bố Vị trí Phỏng vấn
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              Tổng {totalInterviews} phiên
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Tần suất tham gia mock interview theo từng vị trí chuyên môn kỹ thuật
          </p>
        </div>

        {positionDistribution.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Chưa ghi nhận dữ liệu vị trí phỏng vấn.
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {positionDistribution.map((item) => (
              <div key={item.position} className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-800">{item.position}</span>
                  <span className="text-blue-600 font-bold">
                    {item.count} phiên ({item.percentage.toFixed(1)}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-500"
                    style={{ width: `${Math.max(item.percentage, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Core Competencies Performance (6 cols) */}
      <Card className="lg:col-span-6 p-5 bg-white border-slate-200/90 shadow-2xs space-y-4 flex flex-col justify-between">
        <div>
          <div className="border-b border-slate-100 pb-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Đánh giá 5 Trụ cột Kỹ năng Cốt lõi
              </h2>
              <span className="text-xs font-semibold text-slate-500">
                {totalAssessed} phiên đánh giá
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Thang điểm trung bình thực tế ghi nhận qua hệ thống đánh giá phỏng vấn
            </p>
          </div>

          {competencyScores.length === 0 || totalAssessed === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Chưa có phiên phỏng vấn nào hoàn tất chấm điểm để tính trung bình năng lực.
            </div>
          ) : (
            <div className="space-y-3.5 pt-2">
              {competencyScores.map((comp) => {
                const isLowest = stats?.lowestCompetencyName === comp.name;
                return (
                  <div key={comp.key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="flex items-center gap-1.5 text-slate-700">
                        {comp.name}
                        {isLowest && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-0.5">
                            <TrendingDown className="w-3 h-3 text-amber-600" />
                            Thấp nhất
                          </span>
                        )}
                      </span>
                      <span className="text-slate-900 font-bold">{comp.score.toFixed(1)} / 100</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isLowest ? 'bg-amber-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${Math.min(comp.score, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Factual Decision Support Insight */}
        {totalAssessed >= 5 && stats?.lowestCompetencyName ? (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-semibold text-slate-900">Nhận định vận hành:</span>
              <p className="text-[11.5px] leading-relaxed text-slate-600">
                Dựa trên {totalAssessed} phiên hoàn tất có kết quả, nhóm kỹ năng <strong>&ldquo;{stats.lowestCompetencyName}&rdquo;</strong> ghi nhận mức điểm trung bình thấp nhất ({stats.lowestCompetencyScore?.toFixed(1)}/100). Đề xuất bổ sung ngân hàng câu hỏi rèn luyện tình huống chuyên sâu cho ứng viên.
              </p>
            </div>
          </div>
        ) : totalAssessed > 0 ? (
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] text-slate-500 text-center">
            Số lượng phiên đánh giá ({totalAssessed}) còn ít, cần thêm dữ liệu để so sánh năng lực đáng tin cậy.
          </div>
        ) : null}
      </Card>
    </div>
  );
};
