import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, XCircle, MailCheck, Bot } from 'lucide-react';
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
      setErrorMessage('Không tìm thấy mã xác thực email.');
      return;
    }

    const verify = async () => {
      try {
        const response = await authService.verifyEmail(token);
        if (response.success) {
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
        <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-500 to-devie-purple items-center justify-center shadow-lg shadow-brand-500/30 mx-auto">
          <Bot className="w-7 h-7 text-white" />
        </div>

        <Card className="p-8 border border-slate-800 space-y-6">
          {status === 'verifying' && (
            <div className="space-y-4 py-4">
              <MailCheck className="w-12 h-12 text-brand-400 animate-bounce mx-auto" />
              <h3 className="text-xl font-bold text-white">Đang xác thực email...</h3>
              <p className="text-xs text-slate-400">Vui lòng chờ trong giây lát</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-4 py-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white">Xác thực thành công!</h3>
              <p className="text-xs text-slate-400">
                Tài khoản của bạn đã được kích hoạt. Bạn có thể đăng nhập và trải nghiệm nền tảng ngay bây giờ.
              </p>
              <Button size="md" className="w-full mt-4" onClick={() => navigate('/login')}>
                Đến trang Đăng nhập
              </Button>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-4 py-4">
              <div className="w-12 h-12 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center mx-auto">
                <XCircle className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-white">Xác thực không thành công</h3>
              <p className="text-xs text-red-400">{errorMessage}</p>
              <Button variant="outline" size="md" className="w-full mt-4" onClick={() => navigate('/login')}>
                Quay lại Đăng nhập
              </Button>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};
