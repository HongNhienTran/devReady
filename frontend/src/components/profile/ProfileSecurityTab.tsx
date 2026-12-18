import React from 'react';
import {
  Shield,
  Key,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';

interface ProfileSecurityTabProps {
  currentPassword: string;
  setCurrentPassword: (val: string) => void;
  newPassword: string;
  setNewPassword: (val: string) => void;
  confirmPassword: string;
  setConfirmPassword: (val: string) => void;
  onUpdatePassword: (e: React.FormEvent) => void;
  isUpdatingPassword?: boolean;
  securitySuccess: string | null;
  securityError?: string | null;
  hasPassword?: boolean;
}

export const ProfileSecurityTab: React.FC<ProfileSecurityTabProps> = ({
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  onUpdatePassword,
  isUpdatingPassword = false,
  securitySuccess,
  securityError,
  hasPassword = true,
}) => {
  return (
    <div className="p-6 sm:p-8 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-6">
      <div className="border-b border-slate-200 pb-3">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Shield className="w-5 h-5 text-brand-600" />
          <span>{hasPassword ? 'Bảo Mật & Thay Đổi Mật Khẩu' : 'Bảo Mật & Đặt Mật Khẩu'}</span>
        </h3>
      </div>

      {securitySuccess && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2 animate-fadeIn">
          <CheckCircle2 className="w-5 h-5 shrink-0" />
          <span>{securitySuccess}</span>
        </div>
      )}

      {securityError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{securityError}</span>
        </div>
      )}

      <form onSubmit={onUpdatePassword} className="space-y-4 max-w-md">
        {hasPassword ? (
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Mật khẩu hiện tại
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
            />
          </div>
        ) : (
          <p className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
            Bạn đăng nhập bằng Google và chưa có mật khẩu. Đặt mật khẩu bên dưới để có thể đăng nhập bằng email.
          </p>
        )}

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Mật khẩu mới
          </label>
          <input
            type="password"
            required
            maxLength={50}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Tối thiểu 6 ký tự"
            className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Xác nhận mật khẩu mới
          </label>
          <input
            type="password"
            required
            maxLength={50}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Nhập lại mật khẩu mới"
            className="w-full h-11 px-3.5 rounded-xl bg-white border border-slate-300 text-slate-900 placeholder-slate-400 text-sm outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition"
          />
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isUpdatingPassword}
            aria-busy={isUpdatingPassword}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition shadow-xs cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {isUpdatingPassword ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Key className="w-4 h-4" />
            )}
            <span>{isUpdatingPassword ? 'Đang cập nhật...' : hasPassword ? 'Cập nhật mật khẩu' : 'Đặt mật khẩu'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
