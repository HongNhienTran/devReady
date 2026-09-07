import React from 'react';
import { Flame, Layers, Award, Eye, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';

export interface CandidateLearningRecord {
  id: string;
  fullName: string;
  email: string;
  targetPosition: string;
  streak: number;
  totalFlashcardsLearned: number;
  flashcardMasteryPct: number;
  totalQuizzesTaken: number;
  averageQuizScore: number;
  lastActiveAt: string;
  statusLevel: 'DILIGENT' | 'ACTIVE' | 'NEEDS_REMINDER';
}

interface LearningMonitorTableProps {
  records: CandidateLearningRecord[];
  isLoading: boolean;
  onViewDetail: (record: CandidateLearningRecord) => void;
  currentPage: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
}

export const LearningMonitorTable: React.FC<LearningMonitorTableProps> = ({
  records,
  isLoading,
  onViewDetail,
  currentPage,
  totalPages,
  totalElements,
  onPageChange,
}) => {
  return (
    <Card className="p-0 overflow-hidden bg-white border-slate-200 shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider font-bold text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-5 py-3.5">Học viên</th>
              <th className="px-5 py-3.5">Chuỗi học (Streak)</th>
              <th className="px-5 py-3.5">Tiến độ Flashcards</th>
              <th className="px-5 py-3.5">Thành tích Quiz</th>
              <th className="px-5 py-3.5">Lần học gần nhất</th>
              <th className="px-5 py-3.5">Độ chuyên cần</th>
              <th className="px-5 py-3.5 text-right">Chi tiết</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <span className="w-8 h-8 inline-block border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-400 mt-2">Đang tải dữ liệu học tập của ứng viên...</p>
                </td>
              </tr>
            ) : records.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center text-slate-400">
                  Không tìm thấy dữ liệu học tập nào phù hợp.
                </td>
              </tr>
            ) : (
              records.map((item) => {
                const initial = item.fullName ? item.fullName.charAt(0).toUpperCase() : 'U';
                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition duration-150 group">
                    {/* Candidate */}
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 text-blue-700 font-bold flex items-center justify-center shrink-0 shadow-2xs">
                          {initial}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 group-hover:text-blue-600 transition">
                            {item.fullName}
                          </p>
                          <p className="text-[11px] text-slate-400">{item.email}</p>
                          <span className="inline-block text-[10.5px] font-medium text-slate-500 mt-0.5">
                            {item.targetPosition}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Streak */}
                    <td className="px-5 py-3.5">
                      {item.streak >= 7 ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-black bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs">
                          <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                          {item.streak} ngày liên tiếp
                        </span>
                      ) : item.streak >= 3 ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-orange-50 text-orange-700 border border-orange-200">
                          <Flame className="w-3.5 h-3.5 text-orange-500" />
                          {item.streak} ngày
                        </span>
                      ) : item.streak > 0 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                          <Flame className="w-3 h-3 text-slate-400" />
                          {item.streak} ngày
                        </span>
                      ) : (
                        <span className="text-xs text-slate-400 italic">Đứt chuỗi</span>
                      )}
                    </td>

                    {/* Flashcards Progress */}
                    <td className="px-5 py-3.5">
                      <div className="space-y-1 max-w-[140px]">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                          <span className="flex items-center gap-1">
                            <Layers className="w-3 h-3 text-blue-600" /> {item.totalFlashcardsLearned} thẻ
                          </span>
                          <span className="text-blue-600 font-bold">{item.flashcardMasteryPct}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full bg-blue-600 rounded-full transition-all duration-300"
                            style={{ width: `${item.flashcardMasteryPct}%` }}
                          />
                        </div>
                      </div>
                    </td>

                    {/* Quiz Results */}
                    <td className="px-5 py-3.5">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 font-bold text-slate-900">
                          <Award className="w-3.5 h-3.5 text-emerald-600" />
                          <span>{item.averageQuizScore.toFixed(1)} / 100</span>
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Đã làm {item.totalQuizzesTaken} bài kiểm tra
                        </p>
                      </div>
                    </td>

                    {/* Last active */}
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {item.lastActiveAt}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="px-5 py-3.5">
                      {item.statusLevel === 'DILIGENT' ? (
                        <Badge variant="success">Chăm chỉ</Badge>
                      ) : item.statusLevel === 'ACTIVE' ? (
                        <Badge variant="info">Đều đặn</Badge>
                      ) : (
                        <Badge variant="warning">Cần nhắc nhở</Badge>
                      )}
                    </td>

                    {/* Action */}
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => onViewDetail(item)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
                        title="Xem lịch sử học tập & Heatmap"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="p-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Trang <strong className="text-slate-900">{currentPage + 1}</strong> trên <strong className="text-slate-900">{totalPages}</strong> ({totalElements} học viên)
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 0 || isLoading}
              onClick={() => onPageChange(Math.max(0, currentPage - 1))}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
              className="h-7 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            >
              Trước
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages - 1 || isLoading}
              onClick={() => onPageChange(currentPage + 1)}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              className="h-7 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            >
              Tiếp theo
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};
