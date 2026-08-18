import React from 'react';
import { Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0b0f19] py-8 mt-auto transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-base font-extrabold text-slate-900 dark:text-white tracking-tighter">
            dev<span className="text-[#1D4ED8] dark:text-[#3B82F6]">Ready</span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B] ml-0.5 mb-2 inline-block" />
          </span>
          <span className="text-xs text-slate-500">&copy; {new Date().getFullYear()} devReady AI</span>
        </div>

        <div className="flex items-center gap-1 text-xs text-slate-500">
          <span>Xây dựng với</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500 mx-0.5" />
          <span>dành cho cộng đồng lập trình viên Việt Nam</span>
        </div>

        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Điều khoản</a>
          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Bảo mật</a>
          <a href="#" className="hover:text-brand-600 dark:hover:text-white transition-colors">Hỗ trợ AI</a>
        </div>
      </div>
    </footer>
  );
};
