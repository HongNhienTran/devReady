import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Video,
  MessageSquare,
  Award,
  Play,
  FileText,
  ArrowUpRight,
} from 'lucide-react';
import { InterviewSession } from '@/types';

interface ProfileHistoryTabProps {
  interviewHistory: InterviewSession[];
  cvAnalysisHistory: any[];
  savedCvsCount: number;
  isLoadingHistory: boolean;
}

export const ProfileHistoryTab: React.FC<ProfileHistoryTabProps> = ({
  interviewHistory,
  cvAnalysisHistory,
  savedCvsCount,
  isLoadingHistory,
}) => {
  const navigate = useNavigate();

  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-8">
      <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-brand-600" />
            <span>Lịch Sử Phỏng Vấn & Đánh Giá Năng Lực</span>
          </h3>
          <p className="text-xs text-slate-500">
            Theo dõi toàn bộ các phiên phỏng vấn giả lập cùng AI Devie và kết quả phân tích ATS
          </p>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-xs text-slate-500 font-medium">Phiên Phỏng Vấn</span>
          <p className="text-2xl font-bold text-slate-900">
            {interviewHistory.length}
          </p>
          <span className="text-[10px] text-slate-500">Buổi phỏng vấn AI</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-xs text-slate-500 font-medium">Điểm Phỏng Vấn TB</span>
          <p className="text-2xl font-bold text-emerald-600">
            {interviewHistory.filter((s) => s.status === 'COMPLETED').length > 0
              ? Math.round(
                  interviewHistory
                    .filter((s) => s.status === 'COMPLETED')
                    .reduce((acc, s) => acc + (s.overallScore || 85), 0) /
                    interviewHistory.filter((s) => s.status === 'COMPLETED').length
                )
              : 0}
            %
          </p>
          <span className="text-[10px] text-emerald-600 font-medium">Đánh giá theo chuẩn STAR</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-xs text-slate-500 font-medium">Lần Đánh Giá ATS</span>
          <p className="text-2xl font-bold text-slate-900">
            {cvAnalysisHistory.length}
          </p>
          <span className="text-[10px] text-slate-500">Lượt phân tích CV</span>
        </div>

        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
          <span className="text-xs text-slate-500 font-medium">CV Đang Lưu</span>
          <p className="text-2xl font-bold text-slate-900">
            {savedCvsCount}
          </p>
          <span className="text-[10px] text-slate-500">Hồ sơ ứng tuyển</span>
        </div>
      </div>

      {/* Section 1: Lịch Sử Phỏng Vấn AI Devie */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Video className="w-4 h-4 text-brand-600" />
            <span>Lịch Sử Phỏng Vấn Giả Lập AI ({interviewHistory.length})</span>
          </h4>
          <button
            type="button"
            onClick={() => navigate('/interview')}
            className="text-xs font-bold text-brand-600 hover:underline cursor-pointer"
          >
            + Tạo phiên mới
          </button>
        </div>

        {isLoadingHistory && (
          <div className="py-8 text-center text-xs text-slate-400">
            <div className="w-6 h-6 border-2 border-brand-500 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
            <span>Đang tải lịch sử phỏng vấn...</span>
          </div>
        )}

        {!isLoadingHistory && interviewHistory.length === 0 && (
          <div className="p-6 rounded-2xl border-2 border-dashed border-slate-200 text-center space-y-2">
            <Video className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-xs font-semibold text-slate-700">
              Bạn chưa thực hiện phiên phỏng vấn nào
            </p>
            <button
              type="button"
              onClick={() => navigate('/interview')}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-900 text-white hover:bg-slate-800 transition cursor-pointer"
            >
              Bắt đầu phỏng vấn ngay
            </button>
          </div>
        )}

        {!isLoadingHistory && interviewHistory.length > 0 && (
          <div className="space-y-3">
            {interviewHistory.map((s) => {
              const isCompleted = s.status === 'COMPLETED';
              const isVideo = s.mode === 'VIDEO_CALL';

              return (
                <div
                  key={s.id}
                  className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200 hover:border-slate-400 transition shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        isVideo
                          ? 'bg-blue-50 text-blue-600 border border-blue-200'
                          : 'bg-indigo-50 text-indigo-600 border border-indigo-200'
                      }`}
                    >
                      {isVideo ? <Video className="w-5 h-5" /> : <MessageSquare className="w-5 h-5" />}
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="text-sm font-bold text-slate-900">
                          {s.position} ({s.level})
                        </h5>
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-700">
                          {isVideo ? 'Video Call' : 'Text Chat'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-500">
                        Ngày: {s.createdAt ? new Date(s.createdAt).toLocaleDateString('vi-VN') : ''} •{' '}
                        {isCompleted ? (
                          <strong className="text-emerald-600">
                            Điểm đánh giá: {s.overallScore ? Math.round(s.overallScore) : 85}/100
                          </strong>
                        ) : (
                          <span className="text-amber-600 font-medium">Đang dở dang ({s.progressPercentage}%)</span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    {isCompleted ? (
                      <button
                        type="button"
                        onClick={() => navigate(`/interview/report/${s.id}`)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-brand-600 hover:bg-brand-500 text-white transition cursor-pointer"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Xem Báo Cáo STAR</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => navigate(`/interview/room/${s.id}`)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition cursor-pointer"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Tiếp Tục Phòng</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Lịch Sử Đánh Giá CV ATS */}
      <div className="space-y-4 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-600" />
            <span>Lịch Sử Phân Tích & Đánh Giá CV ATS ({cvAnalysisHistory.length})</span>
          </h4>
          <button
            type="button"
            onClick={() => navigate('/resume')}
            className="text-xs font-bold text-indigo-600 hover:underline cursor-pointer"
          >
            Xem chi tiết ATS
          </button>
        </div>

        {cvAnalysisHistory.length === 0 ? (
          <p className="text-xs text-slate-400 italic">Chưa có lịch sử đánh giá CV.</p>
        ) : (
          <div className="space-y-2.5">
            {cvAnalysisHistory.slice(0, 3).map((analysis, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs"
              >
                <div className="flex items-center gap-3">
                  <FileText className="w-4 h-4 text-indigo-500" />
                  <div>
                    <span className="font-bold text-slate-800">
                      {analysis.targetPosition} ({analysis.targetLevel})
                    </span>
                    <span className="text-slate-400 ml-2 text-[11px]">
                      {analysis.analyzedAt ? new Date(analysis.analyzedAt).toLocaleDateString('vi-VN') : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-bold text-emerald-600">
                    {Math.round(analysis.overallScore)}/100
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/resume')}
                    className="text-[11px] font-semibold text-brand-600 hover:underline flex items-center gap-0.5"
                  >
                    <span>Xem</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
