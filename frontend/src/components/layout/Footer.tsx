import React from 'react';
import { Bot, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-[#090d16] py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-brand-600 to-devie-purple flex items-center justify-center text-white">
            <Bot className="w-3.5 h-3.5" />
          </div>
          <span className="text-sm font-semibold text-slate-300">
            dev<span className="text-brand-400">Ready</span> &copy; {new Date().getFullYear()}
          </span>
        </div>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          <span>Xây dựng với</span>
          <Heart className="w-3.5 h-3.5 text-red-500 fill-red-500 mx-0.5" />
          <span>dành cho cộng đồng lập trình viên Việt Nam</span>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-400">
          <a href="#" className="hover:text-white transition-colors">Điều khoản dịch vụ</a>
          <a href="#" className="hover:text-white transition-colors">Chính sách bảo mật</a>
          <a href="#" className="hover:text-white transition-colors">Liên hệ hỗ trợ</a>
        </div>
      </div>
    </footer>
  );
};
