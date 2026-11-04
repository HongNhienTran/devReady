import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, ExternalLink, Bot, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import { CandidateDetailItem } from '@/types';
import { formatDateTime } from './candidateDetailUtils';

interface CandidateActivityHistorySectionProps {
  candidate: CandidateDetailItem;
}

export const CandidateActivityHistorySection: React.FC<CandidateActivityHistorySectionProps> = ({
  candidate,
}) => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'interviews' | 'cvs'>('interviews');

  const interviews = candidate.interviews || [];
  const cvs = candidate.cvs || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-300 font-bold text-[11px]">
            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
            <span>Hoàn thành</span>
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-300 font-bold text-[11px]">
            <Clock className="w-3 h-3 text-blue-600" />
            <span>Đang diễn ra</span>
          </span>
        );
      case 'INITIALIZED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-300 font-bold text-[11px]">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Khởi tạo</span>
          </span>
        );
      case 'CANCELLED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-300 font-bold text-[11px]">
            <AlertTriangle className="w-3 h-3 text-rose-600" />
            <span>Đã hủy</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300 font-semibold text-[11px]">
            {status}
          </span>
        );
    }
  };

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
      {/* Header with Title & Tab Switcher */}
      <div className="px-6 py-4.5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50/50">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Lịch sử hoạt động
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Theo dõi chi tiết các phiên phỏng vấn AI và lượt chấm điểm CV  trên hệ thống
          </p>
        </div>

        {/* Tab Controls */}
        <div className="inline-flex p-1 rounded-xl bg-slate-100 border-2 border-blue-200 text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab('interviews')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeTab === 'interviews'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <span>Phiên phỏng vấn AI ({interviews.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('cvs')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg font-bold transition cursor-pointer ${activeTab === 'cvs'
              ? 'bg-blue-700 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            <span>Lịch sử phân tích CV  ({cvs.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: AI MOCK INTERVIEW SESSIONS */}
      {activeTab === 'interviews' && (
        <div>
          {interviews.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 mx-auto flex items-center justify-center">
                <Bot className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold text-slate-900">
                Ứng viên chưa tham gia phiên phỏng vấn AI nào.
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-6">Mã phiên</th>
                    <th className="py-3.5 px-4">Vị trí & Cấp bậc</th>
                    <th className="py-3.5 px-4">Hình thức</th>
                    <th className="py-3.5 px-4">Điểm AI đánh giá</th>
                    <th className="py-3.5 px-4">Thời lượng</th>
                    <th className="py-3.5 px-4">Thời gian tạo</th>
                    <th className="py-3.5 px-4 text-center">Trạng thái</th>
                    <th className="py-3.5 px-6 text-right">Chi tiết</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {interviews.map((item) => (
                    <tr key={item.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                        {item.id ? item.id.slice(0, 8) + '...' : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-slate-900">
                          {item.position || 'Software Engineer'}
                        </span>
                        {item.level && (
                          <span className="ml-2 px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px] font-bold text-slate-700">
                            {item.level}
                          </span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-700">
                        {item.mode || 'Text Chat'}
                      </td>
                      <td className="py-3.5 px-4">
                        {item.overallScore !== null && item.overallScore !== undefined ? (
                          <span className="font-extrabold text-emerald-700">
                            {Math.round(item.overallScore * 10) / 10} / 100
                          </span>
                        ) : (
                          <span className="text-slate-500 font-medium">Chưa có điểm</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {item.duration || 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {formatDateTime(item.createdAt)}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        {getStatusBadge(item.status)}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <button
                          type="button"
                          onClick={() => navigate(`/interviews/${item.id}`)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 transition cursor-pointer"
                          title="Xem chi tiết phiên phỏng vấn"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: CV  EVALUATIONS */}
      {activeTab === 'cvs' && (
        <div>
          {cvs.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 border border-blue-100 mx-auto flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div className="text-sm font-bold text-slate-900">
                Ứng viên chưa tải lên hoặc phân tích hồ sơ CV nào.
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-600">
                    <th className="py-3.5 px-6">Mã lượt chấm</th>
                    <th className="py-3.5 px-4">Tên tệp CV</th>
                    <th className="py-3.5 px-4">Vị trí JD đối chiếu</th>
                    <th className="py-3.5 px-4">Điểm khớp </th>
                    <th className="py-3.5 px-4">Từ khóa còn thiếu</th>
                    <th className="py-3.5 px-6 text-right">Thời gian phân tích</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {cvs.map((cv) => (
                    <tr key={cv.id} className="hover:bg-blue-50/30 transition-colors">
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                        {cv.id ? cv.id.slice(0, 8) + '...' : 'N/A'}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 max-w-[200px] truncate" title={cv.originalFileName}>
                        {cv.originalFileName || 'CV_UngVien.pdf'}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {cv.targetRole || 'Software Engineer'}
                      </td>
                      <td className="py-3.5 px-4">
                        {cv.matchScore !== null && cv.matchScore !== undefined ? (
                          <span
                            className={`px-2.5 py-0.5 rounded-full font-bold text-[11px] border ${cv.matchScore >= 75
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                              : cv.matchScore >= 60
                                ? 'bg-blue-50 text-blue-800 border-blue-300'
                                : 'bg-amber-50 text-amber-800 border-amber-300'
                              }`}
                          >
                            {cv.matchScore}%
                          </span>
                        ) : (
                          <span className="text-slate-500 font-medium">Chưa có điểm</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-700">
                        {cv.missingKeywordsCount && cv.missingKeywordsCount > 0
                          ? `Thiếu ${cv.missingKeywordsCount} từ khóa`
                          : 'Khớp đầy đủ từ khóa'}
                      </td>
                      <td className="py-3.5 px-6 text-right text-slate-600">
                        {formatDateTime(cv.uploadedAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
};

