import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, Home } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4 space-y-6">
      <div className="w-20 h-20 rounded-3xl bg-slate-800/80 border border-slate-700 flex items-center justify-center text-brand-400">
        <Bot className="w-10 h-10 animate-bounce" />
      </div>
      <div className="space-y-2">
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white">404</h1>
        <p className="text-xl font-semibold text-slate-300">Không tìm thấy trang yêu cầu</p>
        <p className="text-sm text-slate-400 max-w-sm">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được chuyển sang địa chỉ mới.
        </p>
      </div>
      <Button onClick={() => navigate('/')} leftIcon={<Home className="w-4 h-4" />}>
        Về trang chủ
      </Button>
    </div>
  );
};
