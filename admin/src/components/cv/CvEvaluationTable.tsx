import React from 'react';
import {
  FileText,
  Eye,
  Trash2,
  Award,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Filter
} from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { AdminCvEvaluationItem } from '@/types';

interface CvEvaluationTableProps {
  evaluations: AdminCvEvaluationItem[];
  isLoading: boolean;
  onViewDetail: (id: string) => void;
  onDelete: (id: string, fileName: string) => void;
  currentPage: number;
  totalPages: number;
  totalElements: number;
  onPageChange: (page: number) => void;
}

export const CvEvaluationTable: React.FC<CvEvaluationTableProps> = ({
  evaluations,
  isLoading,
  onViewDetail,
  onDelete,
  currentPage,
  totalPages,
  totalElements,
  onPageChange,
}) => {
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

  const formatScoreBadge = (score?: number) => {
    if (score === undefined || score === null) {
      return <Badge variant="neutral">Chưa chấm</Badge>;
    }
    if (score >= 80) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 shadow-2xs">
          <Award className="w-3.5 h-3.5 text-emerald-600" />
          {score.toFixed(1)} / 100
        </span>
      );
    }
    if (score >= 65) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200 shadow-2xs">
          <Award className="w-3.5 h-3.5 text-blue-600" />
          {score.toFixed(1)} / 100
        </span>
      );
    }
    if (score >= 50) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 shadow-2xs">
          <Award className="w-3.5 h-3.5 text-amber-600" />
          {score.toFixed(1)} / 100
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 shadow-2xs">
        <Award className="w-3.5 h-3.5 text-rose-600" />
        {score.toFixed(1)} / 100
      </span>
    );
  };

  const formatMatchLevel = (matchLevel?: string, techMatch?: number) => {
    if (techMatch !== undefined && techMatch !== null) {
      return (
        <div className="space-y-1">
          <span className="text-xs font-bold text-slate-800">{techMatch.toFixed(0)}% khớp Tech</span>
          <div className="w-20 bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${
                techMatch >= 75
                  ? 'bg-emerald-500'
                  : techMatch >= 50
                  ? 'bg-blue-500'
                  : techMatch >= 30
                  ? 'bg-amber-500'
                  : 'bg-rose-500'
              }`}
              style={{ width: `${Math.min(100, techMatch)}%` }}
            />
          </div>
        </div>
      );
    }

    if (!matchLevel) return <span className="text-xs text-slate-400">N/A</span>;
    const upper = matchLevel.toUpperCase();
    if (upper.includes('HIGH') || upper.includes('CAO')) {
      return <Badge variant="success">Rất phù hợp</Badge>;
    }
    if (upper.includes('MEDIUM') || upper.includes('TRUNG')) {
      return <Badge variant="info">Phù hợp</Badge>;
    }
    return <Badge variant="warning">Cần cải thiện</Badge>;
  };

  return (
    <Card className="p-0 overflow-hidden bg-white border-slate-200 shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-[11px] uppercase tracking-wider font-bold text-slate-700 border-b border-slate-200">
            <tr>
              <th className="px-6 py-4">Ứng viên</th>
              <th className="px-6 py-4">File CV</th>
              <th className="px-6 py-4">Vị trí & Cấp bậc</th>
              <th className="px-6 py-4">Điểm ATS</th>
              <th className="px-6 py-4">Độ khớp Tech</th>
              <th className="px-6 py-4">Thời gian phân tích</th>
              <th className="px-6 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isLoading ? (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <span className="w-8 h-8 inline-block border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-400 mt-2">Đang tải danh sách kết quả phân tích CV...</p>
                </td>
              </tr>
            ) : evaluations.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-16 text-center">
                  <div className="space-y-2">
                    <Filter className="w-8 h-8 mx-auto text-slate-400" />
                    <p className="text-sm font-medium text-slate-600">Chưa có kết quả phân tích CV nào phù hợp.</p>
                    <p className="text-xs text-slate-400">Thử thay đổi từ khóa tìm kiếm hoặc kiểm tra lại bộ lọc.</p>
                  </div>
                </td>
              </tr>
            ) : (
              evaluations.map((item) => {
                const initial = item.candidateName ? item.candidateName.charAt(0).toUpperCase() : 'U';

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/80 transition duration-150 group"
                  >
                    {/* Candidate Info */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold flex items-center justify-center shrink-0 shadow-2xs">
                          {initial}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 group-hover:text-blue-600 transition">
                            {item.candidateName}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">{item.candidateEmail}</p>
                        </div>
                      </div>
                    </td>

                    {/* CV File */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-100">
                          <FileText className="w-3.5 h-3.5" />
                        </div>
                        <div className="max-w-[180px]">
                          <p className="font-semibold text-slate-800 truncate" title={item.fileName}>
                            {item.fileName}
                          </p>
                          {item.fileSize ? (
                            <p className="text-[10.5px] text-slate-400">
                              {(item.fileSize / 1024).toFixed(0)} KB • {item.fileType?.toUpperCase() || 'PDF'}
                            </p>
                          ) : (
                            <p className="text-[10.5px] text-slate-400">{item.fileType || 'PDF'}</p>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Target Position & Level */}
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-800">{item.targetPosition || 'Chưa chọn vị trí'}</p>
                      <span className="inline-block mt-0.5 px-2 py-0.5 rounded text-[10.5px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                        {item.targetLevel || 'Junior'}
                      </span>
                    </td>

                    {/* ATS Score */}
                    <td className="px-6 py-4">
                      {formatScoreBadge(item.score)}
                    </td>

                    {/* Match Level */}
                    <td className="px-6 py-4">
                      {formatMatchLevel(item.matchLevel, item.techMatchPercentage)}
                    </td>

                    {/* Analyzed Date */}
                    <td className="px-6 py-4 text-xs font-medium text-slate-600">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {formatDate(item.analyzedAt)}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onViewDetail(item.id)}
                          className="p-2 rounded-xl text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                          title="Xem chi tiết báo cáo phân tích ATS"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(item.id, item.fileName)}
                          className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                          title="Xóa lượt phân tích này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      {totalPages > 1 && (
        <div className="p-3.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>
            Trang <strong className="text-slate-900">{currentPage + 1}</strong> trên tổng số <strong className="text-slate-900">{totalPages}</strong> trang ({totalElements} lượt chấm)
          </span>

          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage === 0 || isLoading}
              onClick={() => onPageChange(Math.max(0, currentPage - 1))}
              leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
              className="h-8 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            >
              Trước
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={currentPage >= totalPages - 1 || isLoading}
              onClick={() => onPageChange(currentPage + 1)}
              rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
              className="h-8 text-xs border-slate-200 bg-white hover:bg-slate-50 text-slate-700"
            >
              Tiếp theo
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
};
