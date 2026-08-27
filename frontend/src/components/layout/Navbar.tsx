import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Sun,
  Moon,
  LogIn,
  ChevronDown,
  BookOpen,
  CheckSquare,
  User,
  FileText,
  BarChart3,
  Shield,
  LogOut
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { useThemeStore } from '@/store/themeStore';
import { Button } from '@/components/ui/Button';

export const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const navigate = useNavigate();

  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnterDropdown = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setIsDropdownOpen(true);
  };

  const handleMouseLeaveDropdown = () => {
    closeTimerRef.current = setTimeout(() => {
      setIsDropdownOpen(false);
    }, 200);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  const handleLogout = () => {
    setIsUserMenuOpen(false);
    logout();
    navigate('/login');
  };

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
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/interview"
            className="px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg transition-colors flex items-center gap-2"
          >
            Luyện Phỏng Vấn
          </Link>

          <Link
            to="/resume"
            className="px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg transition-colors"
          >
            Phân Tích CV & ATS
          </Link>

          {/* Flashcard & Quizzes Dropdown Menu */}
          <div
            ref={dropdownRef}
            className="relative py-2"
            onMouseEnter={handleMouseEnterDropdown}
            onMouseLeave={handleMouseLeaveDropdown}
          >
            <button
              type="button"
              onClick={() => setIsDropdownOpen((prev) => !prev)}
              className={`px-3.5 py-2 text-sm font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${isDropdownOpen
                ? 'text-brand-600 dark:text-white bg-slate-100 dark:bg-slate-800/60'
                : 'text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                }`}
            >
              <span>Flashcard & Quizzes</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-brand-600' : 'text-slate-400'}`} />
            </button>

            {/* Dropdown Popover with Seamless Hover Bridge */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 -mt-1 pt-2 w-64 z-50 animate-fadeIn">
                <div className="p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl shadow-slate-900/10 dark:shadow-black/40 space-y-1">
                  {/* Item 1: Flashcard */}
                  <Link
                    to="/flashcards"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-brand-50 dark:hover:bg-slate-800/80 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400">
                        Flashcard
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Học ngắt quãng & ghi nhớ thuật ngữ
                      </p>
                    </div>
                  </Link>

                  {/* Item 2: Quizzes */}
                  <Link
                    to="/quizzes"
                    onClick={() => setIsDropdownOpen(false)}
                    className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-brand-50 dark:hover:bg-slate-800/80 transition-colors group"
                  >
                    <div className="w-8 h-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <CheckSquare className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-brand-600 dark:group-hover:text-brand-400">
                        Quizzes
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Luyện thi trắc nghiệm kỹ thuật
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/contact"
            className="px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-brand-600 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-lg transition-colors"
          >
            Liên hệ
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 rounded-xl transition-colors cursor-pointer"
            title="Chuyển chế độ sáng/tối"
          >
            {theme === 'dark' ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5 text-slate-700" />}
          </button>

          {isAuthenticated ? (
            /* User Avatar & Interactive Dropdown Menu */
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl border transition-all text-sm font-medium cursor-pointer ${isUserMenuOpen
                  ? 'bg-brand-50 dark:bg-brand-950/80 border-brand-500 ring-2 ring-brand-500/20'
                  : 'bg-slate-100 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 hover:border-brand-500/50'
                  }`}
              >
                <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center bg-brand-600 shadow-2xs">
                  <img src="/devie_head.svg" alt="Devie Avatar" className="w-6 h-6 object-contain" />
                </div>
                <span className="hidden sm:inline text-slate-800 dark:text-slate-200 font-semibold max-w-[120px] truncate">
                  {user?.fullName || 'Ứng viên'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180 text-brand-600' : 'text-slate-400'}`} />
              </button>

              {/* Profile Dropdown Popover */}
              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 p-2 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl shadow-slate-900/15 dark:shadow-black/50 z-50 animate-scaleUp space-y-1">

                  {/* User Profile Header Card */}
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center shadow-xs shrink-0">
                      <img src="/devie_head.svg" alt="Avatar" className="w-8 h-8 object-contain" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {user?.fullName || 'Ứng viên devReady'}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {user?.email || 'ungvien@devready.vn'}
                      </p>
                      <span className="inline-block text-[10px] font-bold px-1.5 py-0.2 rounded bg-brand-100 dark:bg-brand-950 text-brand-700 dark:text-brand-300 mt-1">
                        Candidate Profile
                      </span>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="pt-1 space-y-0.5">
                    <Link
                      to="/profile?tab=info"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-slate-800 transition group"
                    >
                      <User className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
                      <span>Hồ sơ cá nhân</span>
                    </Link>

                    <Link
                      to="/profile?tab=cv"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-slate-800 transition group"
                    >
                      <FileText className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
                      <span>Quản lý CV & Hồ sơ</span>
                    </Link>

                    <Link
                      to="/profile?tab=history"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-slate-800 transition group"
                    >
                      <BarChart3 className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
                      <span>Lịch sử & Kết quả</span>
                    </Link>

                    <Link
                      to="/profile?tab=security"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-brand-50 hover:text-brand-700 dark:hover:bg-slate-800 transition group"
                    >
                      <Shield className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
                      <span>Bảo mật & Đổi mật khẩu</span>
                    </Link>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-slate-100 dark:border-slate-800 my-1" />

                  {/* Logout Button */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất</span>
                  </button>

                </div>
              )}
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
