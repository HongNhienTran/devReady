import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle2, XCircle, MailCheck, ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { authService } from '@/services/authService';

export const VerifyEmailPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMessage('Không tìm thấy mã xác thực email trong liên kết.');
      return;
    }

    const verify = async () => {
      try {
        const response = await authService.verifyEmail(token);
        if (response.success) {
          sessionStorage.removeItem('devready_pending_verify_email');
          setStatus('success');
        }
      } catch (err: any) {
        setStatus('error');
        setErrorMessage(err?.message || 'Mã xác thực không hợp lệ hoặc đã hết hạn.');
      }
    };

    verify();
  }, [token]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="inline-flex w-12 h-12 rounded-2xl bg-blue-600 items-center justify-center shadow-md shadow-blue-500/20 mx-auto text-white">
          <ShieldCheck className="w-6 h-6" />
        </div>

        <Card className="p-8 border border-slate-200 bg-white shadow-sm space-y-6">
          {status === 'verifying' && (
            <div className="space-y-4 py-4">
              <MailCheck className="w-12 h-12 text-blue-600 animate-bounce mx-auto" />
              <h3 className="text-xl font-bold text-slate-900">Đang xác thực email...</h3>
              <p className="text-xs text-slate-500">Vui lòng chờ trong giây lát</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-4 py-4">
              <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-200">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Kích hoạt thành công!</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Tài khoản của bạn đã được kích hoạt thành công. Bây giờ bạn có thể đăng nhập và bắt đầu trải nghiệm toàn bộ tính năng luyện phỏng vấn AI.
              </p>
              <Button size="md" className="w-full mt-4" onClick={() => navigate('/login')}>
                Đến trang Đăng nhập
              </Button>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4 py-4">
              <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-200">
                <XCircle className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">Xác thực không thành công</h3>
              <p className="text-xs text-rose-600 font-medium">{errorMessage}</p>
              <p className="text-xs text-slate-500 leading-relaxed">
                Liên kết này có thể đã hết hạn (sau 15 phút) hoặc đã được sử dụng trước đó. Bạn có thể yêu cầu gửi lại mã OTP mới tại trang Đăng nhập hoặc Đăng ký.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button variant="outline" size="md" className="flex-1" onClick={() => navigate('/login')}>
                  Đến Đăng nhập
                </Button>
                <Link to="/register" className="flex-1">
                  <Button size="md" className="w-full">
                    Đến Đăng ký
                  </Button>
                </Link>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
