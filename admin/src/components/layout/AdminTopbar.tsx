import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Menu, LogOut, Shield, ChevronDown, ChevronRight } from 'lucide-react';
import { useAdminAuthStore } from '@/store/adminAuthStore';
import { useNavigate, useLocation, Link } from 'react-router-dom';

interface AdminTopbarProps {
  onToggleSidebar: () => void;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { admin, logout } = useAdminAuthStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Dynamic Route Breadcrumb based on current path
  const breadcrumbData = useMemo(() => {
    const pathname = location.pathname;

    if (pathname.startsWith('/dashboard') || pathname === '/') {
      return [{ label: 'Tổng quan (Dashboard)', to: '/dashboard', isCurrent: true }];
    }

    if (pathname.startsWith('/candidates')) {
      const isDetail = pathname.includes('/candidates/') && pathname !== '/candidates';
      return [
        { label: 'Quản lý Ứng viên', to: '/candidates', isCurrent: !isDetail },
        ...(isDetail ? [{ label: 'Chi tiết Hồ sơ Ứng viên', to: pathname, isCurrent: true }] : []),
      ];
    }

    if (pathname.startsWith('/interviews')) {
      const isDetail = pathname.includes('/interviews/') && pathname !== '/interviews';
      return [
        { label: 'Phiên phỏng vấn AI', to: '/interviews', isCurrent: !isDetail },
        ...(isDetail ? [{ label: 'Chi tiết Phiên phỏng vấn', to: pathname, isCurrent: true }] : []),
      ];
    }

    if (pathname.startsWith('/flashcards')) {
      const isSetDetail = pathname.includes('/flashcards/sets/');
      return [
        { label: 'Kho Flashcards', to: '/flashcards', isCurrent: !isSetDetail },
        ...(isSetDetail ? [{ label: 'Chi tiết & Chỉnh sửa Bộ thẻ', to: pathname, isCurrent: true }] : []),
      ];
    }

    if (pathname.startsWith('/quizzes')) {
      return [{ label: 'Ngân hàng đề Quiz', to: '/quizzes', isCurrent: true }];
    }

    if (pathname.startsWith('/settings')) {
      return [{ label: 'Cài đặt Hệ thống', to: '/settings', isCurrent: true }];
    }

    return [{ label: 'Quản trị Hệ thống', to: pathname, isCurrent: true }];
  }, [location.pathname]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-5 sm:px-7 lg:px-8 flex items-center justify-between transition-colors shadow-2xs">
      {/* Left: Mobile Toggle & Dynamic Route Breadcrumb Link */}
      <div className="flex items-center gap-3.5">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 lg:hidden transition"
          aria-label="Toggle Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Dynamic Route Bar (Always displays current tab link) */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2.5 text-xs font-semibold">
          <Link
            to="/dashboard"
            className="flex items-center gap-1 text-slate-500 hover:text-blue-600 transition"
          >
            <span className="font-bold text-slate-800 hover:text-blue-600">devReady</span>
          </Link>

          {breadcrumbData.map((item, index) => (
            <React.Fragment key={item.to + index}>
              <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              {item.isCurrent ? (
                <span className="font-bold text-slate-900">
                  {item.label}
                </span>
              ) : (
                <Link
                  to={item.to}
                  className="text-slate-500 hover:text-blue-600 transition font-medium"
                >
                  {item.label}
                </Link>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>

      {/* Right Actions: Admin Profile */}
      <div className="flex items-center gap-3">
        {/* Profile Dropdown with Generous Padding for Name */}
        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-3 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl hover:bg-slate-100 transition cursor-pointer border border-transparent hover:border-slate-200"
          >
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shadow-xs">
              {admin?.fullName ? admin.fullName.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="hidden sm:flex flex-col text-left">
              <span className="text-xs font-bold text-slate-900 truncate max-w-[150px]">
                {admin?.fullName || 'Quản trị viên'}
              </span>
              <span className="text-[10.5px] font-medium text-blue-600">
                Super Admin
              </span>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400 hidden sm:block" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-white border border-slate-200 p-1.5 shadow-xl z-50 animate-fadeIn">
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {admin?.fullName || 'Administrator'}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {admin?.email || 'admin@devready.vn'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDropdownOpen(false);
                  navigate('/settings');
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-slate-700 hover:bg-slate-50 transition"
              >
                <Shield className="w-4 h-4 text-blue-600" />
                <span>Cài đặt hệ thống</span>
              </button>

              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
