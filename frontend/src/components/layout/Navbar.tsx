import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, Sun, Moon, LogIn, User } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { Button } from '@/components/ui/Button';

export const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 dark:border-slate-800/80 bg-white/90 dark:bg-[#0b0f19]/85 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Official Logo Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="h-9 flex items-center">
            {/* Logo devReady SVG */}
            <div className="flex items-center text-slate-900 dark:text-white font-extrabold text-2xl tracking-tighter">
              <span>dev</span>
              <span className="text-[#1D4ED8] dark:text-[#3B82F6]">Ready</span>
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-[#FFC107] to-[#F59E0B] ml-0.5 mb-3 shadow-sm shadow-amber-500/50 inline-block" />
            </div>
            <span className="ml-2 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-md bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-500/20">
              AI Powered
            </span>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/interview"
            className="px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg transition-colors flex items-center gap-2"
          >
            <Sparkles className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            Luyện Phỏng Vấn
          </Link>
          <Link
            to="/resume"
            className="px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg transition-colors"
          >
            Phân Tích CV & ATS
          </Link>
          <Link
            to="/learning"
            className="px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg transition-colors"
          >
            Flashcard & Quizzes
          </Link>
          <Link
            to="/dashboard"
            className="px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg transition-colors"
          >
            Tổng Quan
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition-colors"
            title="Chuyển chế độ sáng/tối"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-slate-100 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 hover:border-brand-500/50 transition-all text-sm font-medium"
              >
                <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center bg-brand-600">
                  <img src="/devie_head.svg" alt="Devie Avatar" className="w-6 h-6 object-contain" />
                </div>
                <span className="hidden sm:inline text-slate-800 dark:text-slate-200">{user?.fullName || 'Ứng viên'}</span>
              </Link>
              <Button variant="ghost" size="sm" onClick={logout}>
                Đăng xuất
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => navigate('/login')} leftIcon={<LogIn className="w-4 h-4" />}>
                Đăng nhập
              </Button>
              <Button variant="primary" size="sm" onClick={() => navigate('/register')}>
                Bắt đầu ngay
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
