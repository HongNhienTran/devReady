import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { adminAuthService } from '@/services/adminAuthService';
import { useAdminAuthStore } from '@/store/adminAuthStore';

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAdminAuthStore();

  const [email, setEmail] = useState('admin@devready.com');
  const [password, setPassword] = useState('password123');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsLoading(true);

    try {
      const response = await adminAuthService.login({ email, password });
      const data = response.data;

      if (data.user && data.user.role !== 'ADMIN') {
        setErrorMessage('Tài khoản này không có quyền Quản trị viên (ADMIN).');
        return;
      }

      setAuth(data.accessToken, data.refreshToken, data.user);
      navigate('/dashboard');
    } catch (err: any) {
      setErrorMessage(
        err?.message || 'Đăng nhập thất bại. Vui lòng kiểm tra lại email hoặc mật khẩu.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 sm:p-6 text-slate-900 selection:bg-brand-500 selection:text-white relative overflow-hidden">
      {/* Subtle geometric background grid pattern */}
      <div 
        className="absolute inset-0 pointer-events-none opacity-60"
        style={{
          backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
          backgroundSize: '24px 24px'
        }}
      />
      
      {/* Soft gradient blur for ambient lightness */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-100/40 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-slate-200/40 rounded-full blur-3xl pointer-events-none" />

      <div className="relative w-full max-w-md space-y-6 animate-fadeIn">
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center">
            <div className="flex items-center text-slate-900 font-extrabold text-3xl tracking-tight select-none">
              <span>dev</span>
              <span className="text-brand-600">Ready</span>
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-amber-400 to-amber-500 ml-1 mb-3 shadow-xs inline-block" />
            </div>
          </div>
          
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold tracking-wide">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Cổng Quản Trị Hệ Thống</span>
            </div>
            <p className="text-sm text-slate-500 pt-1">
              Đăng nhập tài khoản Quản trị viên để tiếp tục
            </p>
          </div>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-7 sm:p-8 shadow-xl shadow-slate-200/60">
          {errorMessage && (
            <div className="mb-6 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-fadeIn font-medium">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email Quản trị viên"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@devready.com"
              leftIcon={<Mail className="w-4 h-4" />}
            />

            <Input
              label="Mật khẩu bảo mật"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              leftIcon={<Lock className="w-4 h-4" />}
            />

            <Button
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-3 font-bold text-sm shadow-md shadow-brand-500/20"
              isLoading={isLoading}
              rightIcon={<ArrowRight className="w-4 h-4" />}
            >
              Đăng nhập Quản trị
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-100 text-center text-xs text-slate-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-brand-600 shrink-0" />
            <span>Khu vực xác thực bảo mật nội bộ devReady</span>
          </div>
        </div>

        {/* Return to frontend portal */}
        <div className="text-center text-xs text-slate-500">
          <span>Bạn là ứng viên hoặc người học? </span>
          <a
            href="http://localhost:3000"
            className="font-semibold text-brand-600 hover:text-brand-700 hover:underline inline-flex items-center gap-0.5"
          >
            Quay về Cổng Ứng viên
          </a>
        </div>
      </div>
    </div>
  );
};

