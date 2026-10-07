import React, { useRef } from 'react';
import {
  User,
  FileText,
  BarChart3,
  Shield,
  LogOut,
  Camera,
} from 'lucide-react';
import { ProfileTab } from '@/types';

interface ProfileSidebarProps {
  activeTab: ProfileTab;
  onTabChange: (tab: ProfileTab) => void;
  savedCvsCount: number;
  fullName: string;
  bio?: string;
  avatar: string;
  onAvatarUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onResetAvatar: () => void;
  isUpdatingAvatar: boolean;
  onLogout: () => void;
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({
  activeTab,
  onTabChange,
  savedCvsCount,
  fullName,
  bio,
  avatar,
  onAvatarUpload,
  onResetAvatar,
  isUpdatingAvatar,
  onLogout,
}) => {
  const avatarFileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="lg:col-span-4 space-y-6 sticky top-24">
      {/* User Profile Card */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col items-center text-center space-y-3">
          {/* Avatar with change button */}
          <div className="relative group">
            <div className="w-20 h-20 rounded-2xl border-2 border-slate-200 overflow-hidden bg-slate-50 flex items-center justify-center shadow-xs">
              <img
                src={avatar || '/devie.svg'}
                alt="Avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/devie.svg';
                }}
              />
            </div>
            <input
              type="file"
              ref={avatarFileInputRef}
              onChange={onAvatarUpload}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={() => avatarFileInputRef.current?.click()}
              disabled={isUpdatingAvatar}
              title="Thay đổi ảnh đại diện"
              className="absolute -bottom-1 -right-1 w-7 h-7 rounded-lg bg-slate-900 text-white hover:bg-brand-600 flex items-center justify-center shadow-sm transition-all duration-200 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1 w-full min-w-0">
            <h3 className="text-base font-bold text-slate-900 truncate">
              {fullName || 'Ứng viên'}
            </h3>
            <p className={`text-xs ${bio?.trim() ? 'text-slate-600 line-clamp-2' : 'text-slate-400 italic'}`}>
              {bio?.trim() || 'Bio trống'}
            </p>
          </div>

          {avatar !== '/devie.svg' && (
            <div className="pt-1">
              <button
                type="button"
                onClick={onResetAvatar}
                disabled={isUpdatingAvatar}
                className="px-2.5 py-1 text-[11px] font-medium text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 transition cursor-pointer"
                title="Đặt lại ảnh Devie mặc định"
              >
                Đặt lại ảnh mặc định
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Sidebar Navigation Menu */}
      <div className="p-2.5 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-1">
        <button
          type="button"
          onClick={() => onTabChange('info')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'info'
              ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <User className={`w-4 h-4 ${activeTab === 'info' ? 'text-brand-600' : 'text-slate-400'}`} />
          <span>Thông tin cá nhân</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('cv')}
          className={`w-full flex items-center justify-between px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'cv'
              ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <div className="flex items-center gap-3">
            <FileText className={`w-4 h-4 ${activeTab === 'cv' ? 'text-brand-600' : 'text-slate-400'}`} />
            <span>Quản lý CV & Hồ sơ</span>
          </div>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium">
            {savedCvsCount}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('history')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'history'
              ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <BarChart3 className={`w-4 h-4 ${activeTab === 'history' ? 'text-brand-600' : 'text-slate-400'}`} />
          <span>Lịch sử & Thống kê</span>
        </button>

        <button
          type="button"
          onClick={() => onTabChange('security')}
          className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'security'
              ? 'bg-brand-50 text-brand-700 border border-brand-200 shadow-2xs'
              : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
          }`}
        >
          <Shield className={`w-4 h-4 ${activeTab === 'security' ? 'text-brand-600' : 'text-slate-400'}`} />
          <span>Bảo mật & Đổi mật khẩu</span>
        </button>

        <div className="border-t border-slate-100 my-1" />

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Đăng xuất</span>
        </button>
      </div>
    </div>
  );
};
