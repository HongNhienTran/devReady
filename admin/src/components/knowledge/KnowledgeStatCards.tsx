import React from 'react';
import { Briefcase, MessageSquare, Database, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface KnowledgeStatCardsProps {
  jdCount: number;
  activeJdCount?: number;
  questionCount: number;
  lastSynced?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const KnowledgeStatCards: React.FC<KnowledgeStatCardsProps> = ({
  jdCount,
  activeJdCount,
  questionCount,
  lastSynced = 'Vừa xong',
  onRefresh,
  isRefreshing = false,
}) => {
  const shownActiveCount = activeJdCount !== undefined ? activeJdCount : jdCount;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      {/* 1. JDs Card */}
      <Card className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-blue-200 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Kho JD Mẫu (DB)
          </span>
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Briefcase className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-slate-900">{jdCount}</span>
          <span className="text-xs font-medium text-slate-400">bản JD mẫu</span>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
          {shownActiveCount}/{jdCount} đang hiển thị cho ứng viên
        </div>
      </Card>

      {/* 2. Interview Question Bank Card */}
      <Card className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-emerald-200 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Ngân Hàng Câu Hỏi
          </span>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <MessageSquare className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-slate-900">{questionCount}</span>
          <span className="text-xs font-medium text-slate-400">câu hỏi chuẩn hóa</span>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Sẵn sàng phục vụ AI phỏng vấn
        </div>
      </Card>

      {/* 3. Knowledge Engine Status Card */}
      <Card className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-teal-200 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Cơ Sở Dữ Liệu
          </span>
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-600 flex items-center justify-center">
            <Database className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <span className="text-base font-bold text-slate-900">Đồng bộ PostgreSQL</span>
            <p className="text-[11px] text-slate-400 mt-0.5">Cập nhật: {lastSynced}</p>
          </div>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="p-2 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer disabled:opacity-50"
              title="Đồng bộ lại"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-blue-600' : ''}`} />
            </button>
          )}
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-teal-700 font-medium">
          <span>Tích hợp RAG Knowledge Hub</span>
        </div>
      </Card>
    </div>
  );
};
