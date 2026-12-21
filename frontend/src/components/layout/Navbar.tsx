import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  LogIn,
  ChevronDown,
  User,
  FileText,
  BarChart3,
  Shield,
  LogOut
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export const Navbar: React.FC = () => {
  const { isAuthenticated, user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) => {
    return location.pathname.startsWith(path);
  };
  const isDropdownActive = location.pathname.startsWith('/flashcards') || location.pathname.startsWith('/quizzes');

  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState<boolean>(false);
  const [isScrolled, setIsScrolled] = useState<boolean>(false);

  useEffect(() => {
    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const nextScrolled = window.scrollY > 15;
          setIsScrolled((prev) => (prev !== nextScrolled ? nextScrolled : prev));
          ticking = false;
        });
        ticking = true;
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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
    <header
      className={`sticky top-0 z-50 w-full gpu-layer transition-all duration-300 ${
        isScrolled
          ? 'border-b border-slate-200/90 dark:border-slate-800 bg-white/85 dark:bg-[#0b0f19]/85 backdrop-blur-xl shadow-xs'
          : 'border-b border-slate-200/50 dark:border-slate-800/50 bg-white/95 dark:bg-[#0b0f19]/95 backdrop-blur-md'
      }`}
    >
      <div className="max-w-7xl 2xl:max-w-[1536px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">

        {/* Official Logo Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="h-9 flex items-center">
            {/* Logo devReady SVG */}
            <div className="flex items-center text-slate-900 font-extrabold text-2xl tracking-tighter">
              <span>dev</span>
              <span className="text-[#1D4ED8]">Ready</span>
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-[#FFC107] to-[#F59E0B] ml-0.5 mb-3 shadow-sm shadow-amber-500/50 inline-block" />
            </div>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            className={`px-3.5 py-2 text-sm rounded-lg transition-colors ${location.pathname === "/"
                ? "text-[#F59E0B] font-bold"
                : "font-medium text-slate-700 hover:text-[#F59E0B]"
              }`}
          >
            Trang chủ
          </Link>

          <Link
            to="/interview"
            className={`px-3.5 py-2 text-sm rounded-lg transition-colors flex items-center gap-2 ${isActive('/interview')
                ? 'text-[#F59E0B] font-bold'
                : 'font-medium text-slate-700 hover:text-[#F59E0B]'
              }`}
          >
            Luyện Phỏng Vấn
          </Link>

          <Link
            to="/resume"
            className={`px-3.5 py-2 text-sm rounded-lg transition-colors ${isActive('/resume')
                ? 'text-[#F59E0B] font-bold'
                : 'font-medium text-slate-700 hover:text-[#F59E0B]'
              }`}
          >
            Phân Tích CV
          </Link>
          <Link
            to="/roadmap"
            className={`px-3.5 py-2 text-sm rounded-lg transition-colors ${isActive('/roadmap')
                ? 'text-[#F59E0B] font-bold'
                : 'font-medium text-slate-700 hover:text-[#F59E0B]'
              }`}
          >
            Gợi Ý Lộ Trình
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
              className={`px-3.5 py-2 text-sm rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${isDropdownActive
                  ? 'text-[#F59E0B] font-bold'
                  : isDropdownOpen
                    ? 'text-slate-900 font-medium'
                    : 'font-medium text-slate-700 hover:text-[#F59E0B]'
                }`}
            >
              <span>Flashcard & Quizzes</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180 text-[#F59E0B]' : isDropdownActive ? 'text-[#F59E0B]' : 'text-slate-400'}`} />
            </button>

            {/* Dropdown Popover with Seamless Hover Bridge */}
            {isDropdownOpen && (
              <div className="absolute top-full left-0 -mt-1 pt-2 w-60 z-50 animate-fadeIn">
                <div className="p-2 rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-900/10 space-y-1">
                  {/* Item 1: Flashcard */}
                  <Link
                    to="/flashcards"
                    onClick={() => setIsDropdownOpen(false)}
                    className="block p-2.5 rounded-xl transition-colors hover:bg-slate-50 group"
                  >
                    <p className={`text-sm font-bold transition-colors ${isActive('/flashcards') ? 'text-[#F59E0B]' : 'text-slate-900 group-hover:text-[#F59E0B]'}`}>
                      Flashcard
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Học ngắt quãng & ghi nhớ thuật ngữ
                    </p>
                  </Link>

                  {/* Item 2: Quizzes */}
                  <Link
                    to="/quizzes"
                    onClick={() => setIsDropdownOpen(false)}
                    className="block p-2.5 rounded-xl transition-colors hover:bg-slate-50 group"
                  >
                    <p className={`text-sm font-bold transition-colors ${isActive('/quizzes') ? 'text-[#F59E0B]' : 'text-slate-900 group-hover:text-[#F59E0B]'}`}>
                      Quizzes
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Luyện thi trắc nghiệm kỹ thuật
                    </p>
                  </Link>
                </div>
              </div>
            )}
          </div>

          <Link
            to="/contact"
            className={`px-3.5 py-2 text-sm rounded-lg transition-colors ${isActive('/contact')
                ? 'text-[#F59E0B] font-bold'
                : 'font-medium text-slate-700 hover:text-[#F59E0B]'
              }`}
          >
            Liên hệ
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            /* User Avatar & Interactive Dropdown Menu */
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                className={`flex items-center gap-2 p-1.5 pr-3 rounded-xl border transition-all text-sm font-medium cursor-pointer ${isUserMenuOpen
                  ? 'bg-brand-50 border-brand-500 ring-2 ring-brand-500/20'
                  : 'bg-slate-100 border-slate-200 hover:border-brand-500/50'
                  }`}
              >
                <div className="w-7 h-7 rounded-lg overflow-hidden flex items-center justify-center bg-brand-50 border border-slate-200 shadow-2xs">
                  <img
                    src={user?.avatar || '/devie.svg'}
                    alt="Devie Avatar"
                    className="w-6 h-6 object-contain"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/devie.svg'; }}
                  />
                </div>
                <span className="hidden sm:inline text-slate-800 font-semibold max-w-[120px] truncate">
                  {user?.fullName || 'Ứng viên'}
                </span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isUserMenuOpen ? 'rotate-180 text-brand-600' : 'text-slate-400'}`} />
              </button>

              {/* Profile Dropdown Popover */}
              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-72 p-2 rounded-2xl bg-white border border-slate-200 shadow-2xl shadow-slate-900/15 z-50 animate-scaleUp space-y-1">

                  {/* User Profile Header Card */}
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center shadow-xs shrink-0 overflow-hidden">
                      <img
                        src={user?.avatar || '/devie.svg'}
                        alt="Avatar"
                        className="w-8 h-8 object-contain"
                        onError={(e) => { (e.target as HTMLImageElement).src = '/devie.svg'; }}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">
                        {user?.fullName || 'Ứng viên devReady'}
                      </h4>
                      <p className="text-xs text-slate-500 truncate">
                        {user?.email || 'ungvien@devready.vn'}
                      </p>
                    </div>
                  </div>

                  {/* Menu Items */}
                  <div className="pt-1 space-y-0.5">
                    <Link
                      to="/profile?tab=info"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition group"
                    >
                      <User className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
                      <span>Hồ sơ cá nhân</span>
                    </Link>

                    <Link
                      to="/profile?tab=cv"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition group"
                    >
                      <FileText className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
                      <span>Quản lý CV & Hồ sơ</span>
                    </Link>

                    <Link
                      to="/profile?tab=history"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition group"
                    >
                      <BarChart3 className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
                      <span>Lịch sử & Kết quả</span>
                    </Link>

                    <Link
                      to="/profile?tab=security"
                      onClick={() => setIsUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-brand-50 hover:text-brand-700 transition group"
                    >
                      <Shield className="w-4 h-4 text-slate-400 group-hover:text-brand-600" />
                      <span>Bảo mật & Đổi mật khẩu</span>
                    </Link>
                  </div>

                  {/* Divider */}
                  <div className="border-t border-slate-100 my-1" />

                  {/* Logout Button */}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-semibold text-red-600 hover:bg-red-50 transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất</span>
                  </button>

                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-slate-900 hover:text-brand-600 hover:bg-slate-100 rounded-xl transition-all duration-200 cursor-pointer"
              >
                <LogIn className="w-4 h-4 text-slate-900" />
                <span>Đăng nhập</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
