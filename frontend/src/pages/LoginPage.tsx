import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, LogIn, AlertCircle, ShieldCheck, CheckCircle2, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { authService } from '@/services/authService';
import { useAuthStore } from '@/store/authStore';
import { TermsConsentCheckbox, TERMS_CONSENT_ERROR } from '@/components/legal/TermsConsentCheckbox';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [isOtpMode, setIsOtpMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isResending, setIsResending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [consentError, setConsentError] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agreedTerms) {
      setConsentError(true);
      setErrorMessage(TERMS_CONSENT_ERROR);
      return;
    }
    setIsLoading(true);
    setErrorMessage(null);
    setResendMessage(null);

    try {
      const response = await authService.login({ email, password });
      if (response.success && response.data) {
        const { user, accessToken, refreshToken } = response.data;
        setAuth(user, accessToken, refreshToken);
        navigate('/dashboard');
      }
    } catch (err: any) {
      const msg = err?.message || 'Đăng nhập thất bại, vui lòng kiểm tra email và mật khẩu.';
      setErrorMessage(msg);
      if (msg.includes('chưa được kích hoạt') || msg.includes('OTP')) {
        setIsOtpMode(true);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      setErrorMessage('Vui lòng nhập đủ 6 chữ số mã OTP.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const response = await authService.verifyOtp(email, otp);
      if (response.success) {
        setResendMessage('Xác thực OTP thành công! Đang tiến hành đăng nhập...');
        // Tự động đăng nhập
        const loginRes = await authService.login({ email, password });
        if (loginRes.success && loginRes.data) {
          const { user, accessToken, refreshToken } = loginRes.data;
          setAuth(user, accessToken, refreshToken);
          navigate('/dashboard');
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Mã OTP không chính xác hoặc đã hết hạn.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setIsResending(true);
    setErrorMessage(null);
    setResendMessage(null);

    try {
      await authService.resendVerification(email);
      setResendMessage('Mã OTP mới đã được gửi tới email của bạn.');
    } catch (err: any) {
      setErrorMessage('Không thể gửi lại mã OTP, vui lòng thử lại sau.');
    } finally {
      setIsResending(false);
    }
  };

  const handleGoogleLogin = () => {
    if (!agreedTerms) {
      setConsentError(true);
      setErrorMessage(TERMS_CONSENT_ERROR);
      return;
    }
    setErrorMessage('Đăng nhập Google OAuth chưa được kích hoạt trong môi trường hiện tại. Vui lòng đăng nhập bằng email và mật khẩu.');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {isOtpMode ? 'Xác thực tài khoản' : 'Đăng nhập tài khoản'}
          </h2>
          <p className="text-sm text-slate-600">
            {isOtpMode ? `Nhập mã OTP 6 chữ số đã gửi tới ${email}` : 'Chào mừng bạn quay trở lại với devReady'}
          </p>
        </div>

        <Card className="p-8 border border-slate-200 dark:border-slate-800">
          {errorMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {resendMessage && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{resendMessage}</span>
            </div>
          )}

          {isOtpMode ? (
            /* FORM XÁC THỰC OTP TRỰC TIẾP TRÊN LOGIN */
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center p-3.5 bg-brand-50 dark:bg-brand-950/40 rounded-xl border border-brand-200 dark:border-brand-800 space-y-1">
                <ShieldCheck className="w-7 h-7 text-brand-600 dark:text-brand-400 mx-auto" />
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Tài khoản của bạn chưa được kích hoạt. Vui lòng nhập mã OTP để tiếp tục.
                </p>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-center text-slate-600 dark:text-slate-400">
                  Mã OTP 6 chữ số
                </label>
                <input
                  type="text"
                  maxLength={6}
                  required
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="------"
                  className="block w-full text-center text-2xl font-mono tracking-[10px] py-3 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-500 font-bold"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={isLoading}
                leftIcon={<CheckCircle2 className="w-4 h-4" />}
              >
                Xác nhận mã OTP & Đăng nhập
              </Button>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
                <button
                  type="button"
                  onClick={() => setIsOtpMode(false)}
                  className="hover:text-slate-800 dark:hover:text-slate-200 underline"
                >
                  Quay lại đăng nhập
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending}
                  className="hover:text-brand-600 dark:hover:text-brand-400 inline-flex items-center gap-1 font-semibold"
                >
                  <RefreshCw className={`w-3 h-3 ${isResending ? 'animate-spin' : ''}`} />
                  Gửi lại mã OTP
                </button>
              </div>
            </form>
          ) : (
            /* FORM ĐĂNG NHẬP THÔNG THƯỜNG */
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
                  Email
                </label>
                <div className="relative rounded-xl overflow-hidden">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Mail className="w-5 h-5" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="block w-full pl-10 pr-3 py-2.5 bg-white dark:bg-slate-900/80 border border-slate-300 dark:border-slate-700/80 rounded-xl text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Mật khẩu
                </label>
                <div className="relative rounded-xl overflow-hidden">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <Lock className="w-5 h-5" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="block w-full pl-10 pr-3 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm"
                  />
                </div>
                {/* Nút quên mật khẩu nằm dưới ô input mật khẩu */}
                <div className="flex justify-end pt-0.5">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-medium text-brand-600 hover:text-brand-700 hover:underline transition-colors"
                  >
                    Quên mật khẩu?
                  </Link>
                </div>
              </div>

              <TermsConsentCheckbox
                checked={agreedTerms}
                onChange={(v) => {
                  setAgreedTerms(v);
                  if (v) setConsentError(false);
                }}
                showError={consentError}
              />

              <Button
                type="submit"
                size="lg"
                className="w-full"
                isLoading={isLoading}
                leftIcon={<LogIn className="w-4 h-4" />}
              >
                Đăng nhập
              </Button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-2 bg-white text-slate-500">Hoặc tiếp tục với</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="w-full h-11 flex items-center justify-center gap-2.5 px-4 rounded-xl border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-800 hover:text-slate-900 transition-all duration-200 shadow-xs cursor-pointer active:scale-[0.99]"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>Google</span>
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-slate-600 dark:text-slate-400">
            Chưa có tài khoản?{' '}
            <Link to="/register" className="font-semibold text-brand-600 dark:text-brand-400 hover:underline">
              Đăng ký ngay
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
};
