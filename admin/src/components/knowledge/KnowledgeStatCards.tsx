import React from 'react';
import { Briefcase, FileCheck, Award, Database, RefreshCw } from 'lucide-react';
import { Card } from '@/components/ui/Card';

interface KnowledgeStatCardsProps {
  jdCount: number;
  cvCount: number;
  rubricCount: number;
  lastSynced?: string;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const KnowledgeStatCards: React.FC<KnowledgeStatCardsProps> = ({
  jdCount,
  cvCount,
  rubricCount,
  lastSynced = 'Hôm nay, 16:45',
  onRefresh,
  isRefreshing = false,
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. JDs Card */}
      <Card className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-blue-200 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Mô Tả Công Việc (JD)
          </span>
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <Briefcase className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-slate-900">{jdCount}</span>
          <span className="text-xs font-medium text-slate-400">vị trí chuẩn hóa</span>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500" />
          Đang áp dụng đối chiếu CV
        </div>
      </Card>

      {/* 2. Sample CVs Card */}
      <Card className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-emerald-200 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Hồ Sơ Mẫu Benchmark
          </span>
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <FileCheck className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-slate-900">{cvCount}</span>
          <span className="text-xs font-medium text-slate-400">hồ sơ tham chiếu</span>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-slate-500 font-medium">
          <span>Chuẩn hóa định dạng ATS 90+</span>
        </div>
      </Card>

      {/* 3. Interview Rubrics Card */}
      <Card className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-purple-200 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Tiêu Chuẩn Phỏng Vấn
          </span>
          <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-baseline gap-2">
          <span className="text-2xl font-black text-slate-900">{rubricCount}</span>
          <span className="text-xs font-medium text-slate-400">nhóm năng lực cốt lõi</span>
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-purple-700 font-medium">
          <span>Khung STAR & Kỹ thuật</span>
        </div>
      </Card>

      {/* 4. Knowledge Engine Status Card */}
      <Card className="p-4 bg-white border border-slate-200 rounded-xl shadow-2xs hover:border-indigo-200 transition">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Cơ Sở Dữ Liệu
          </span>
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Database className="w-4 h-4" />
          </div>
        </div>
        <div className="mt-2 flex items-center justify-between">
          <div>
            <span className="text-base font-bold text-slate-900">Hoạt động ổn định</span>
            <p className="text-[11px] text-slate-400 mt-0.5">Cập nhật: {lastSynced}</p>
          </div>
          {onRefresh && (
            <button
              onClick={onRefresh}
              disabled={isRefreshing}
              title="Làm mới dữ liệu tri thức"
              aria-label="Làm mới dữ liệu tri thức"
              className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-blue-600 transition cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
        <div className="mt-2.5 flex items-center gap-1.5 text-[11px] text-emerald-600 font-medium">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          Sẵn sàng phục vụ đánh giá
        </div>
      </Card>
    </div>
  );
};
