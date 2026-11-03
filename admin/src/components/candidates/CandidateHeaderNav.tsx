import React from 'react';

interface CandidateHeaderNavProps {
  screen: 'dashboard' | 'list';
  onScreenChange: (screen: 'dashboard' | 'list') => void;
  totalCandidates: number;
}

export const CandidateHeaderNav: React.FC<CandidateHeaderNavProps> = ({
  screen,
  onScreenChange,
  totalCandidates,
}) => {
  // Ẩn thanh header khi chuyển qua danh sách ứng viên để chừa chỗ cho bảng dữ liệu
  if (screen === 'list') {
    return null;
  }

  return (
    <div className="bg-white border-b border-slate-200 -mt-5 -mx-4 sm:-mx-6 lg:-mx-8 px-4 sm:px-6 lg:px-8 py-3 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-end gap-3">
        {/* View Switcher Controls */}
        <div className="flex items-center gap-2">
          <div className="inline-flex p-1 rounded-xl bg-slate-100 border border-slate-200 text-xs">
            <button
              type="button"
              onClick={() => onScreenChange('dashboard')}
              className="px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer bg-blue-600 text-white shadow-xs"
            >
              Tổng quan
            </button>
            <button
              type="button"
              onClick={() => onScreenChange('list')}
              className="px-3.5 py-1.5 rounded-lg font-semibold transition-all cursor-pointer text-slate-600 hover:text-slate-900"
            >
              Danh sách ứng viên ({totalCandidates})
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

