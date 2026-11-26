import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Menu, X, ChevronRight, ChevronDown, LogOut } from 'lucide-react';
import { useLocation, useNavigate, Link, NavLink } from 'react-router-dom';
import clsx from 'clsx';
import { useAdminAuthStore } from '@/store/adminAuthStore';

interface NavSubItem {
  to: string;
  label: string;
}

interface NavGroupItem {
  id: string;
  label: string;
  to?: string;
  matchPrefixes: string[];
  children?: NavSubItem[];
}

export const AdminTopbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAdminAuthStore();

  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const navRef = useRef<HTMLDivElement>(null);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  useEffect(() => {
    setOpenDropdownId(null);
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdownId(null);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdownId(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navItems: NavGroupItem[] = [
    {
      id: 'dashboard',
      label: 'Tổng quan',
      to: '/dashboard',
      matchPrefixes: ['/dashboard'],
    },
    {
      id: 'users',
      label: 'Hoạt động người dùng',
      matchPrefixes: ['/candidates', '/interviews', '/cv-evaluations', '/learning-monitor'],
      children: [
        { to: '/candidates', label: 'Quản lý Ứng viên' },
        { to: '/interviews', label: 'Phiên phỏng vấn AI' },
        { to: '/cv-evaluations', label: 'Lượt phân tích CV' },
        { to: '/learning-monitor', label: 'Theo dõi Học tập' },
      ],
    },
    {
      id: 'knowledge',
      label: 'Kho Tri Thức',
      matchPrefixes: ['/knowledge', '/rag-knowledge-hub'],
      children: [
        { to: '/knowledge?tab=jds', label: 'JD Mẫu Luyện Tập' },
        { to: '/knowledge?tab=questions', label: 'Ngân Hàng Câu Hỏi Phỏng Vấn' },
      ],
    },
    {
      id: 'learning',
      label: 'Học tập',
      matchPrefixes: ['/flashcards', '/quizzes'],
      children: [
        { to: '/flashcards?tab=sets', label: 'Bộ thẻ Flashcard' },
        { to: '/flashcards?tab=cards', label: 'Kho thẻ Flashcard lẻ' },
        { to: '/quizzes?tab=sets', label: 'Bộ đề trắc nghiệm (Quiz)' },
        { to: '/quizzes?tab=questions', label: 'Kho câu hỏi Quiz lẻ' },
      ],
    },
  ];

  const isGroupActive = (item: NavGroupItem) => {
    if (item.id === 'dashboard' && location.pathname === '/') return true;
    return item.matchPrefixes.some((prefix) => location.pathname.startsWith(prefix));
  };

  const isSubItemActive = (subTo: string) => {
    const [path, query] = subTo.split('?');
    if (!location.pathname.startsWith(path)) return false;
    if (!query) return true;
    const targetParams = new URLSearchParams(query);
    const currentParams = new URLSearchParams(location.search);
    const targetTab = targetParams.get('tab');
    const currentTab = currentParams.get('tab');
    if (path === '/knowledge') return (currentTab || 'jds') === targetTab;
    if (path === '/flashcards' || path === '/quizzes') return (currentTab || 'sets') === targetTab;
    return true;
  };

  const breadcrumbData = useMemo(() => {
    const pathname = location.pathname;

    if (pathname.startsWith('/dashboard') || pathname === '/') {
      return [{ label: 'Tổng quan', to: '/dashboard', isCurrent: true }];
    }
    if (pathname.startsWith('/candidates')) {
      const isDetail = pathname.includes('/candidates/') && pathname !== '/candidates';
      return [
        { label: 'Quản lý Ứng viên', to: '/candidates', isCurrent: !isDetail },
        ...(isDetail ? [{ label: 'Chi tiết Hồ sơ Ứng viên', to: pathname, isCurrent: true }] : []),
      ];
    }
    if (pathname.startsWith('/cv-evaluations')) {
      const isList = pathname === '/cv-evaluations/list';
      const isDetail = !isList && pathname.includes('/cv-evaluations/') && pathname !== '/cv-evaluations';
      return [
        { label: 'Lượt phân tích CV', to: '/cv-evaluations', isCurrent: !isList && !isDetail },
        ...(isList ? [{ label: 'Danh sách lượt phân tích CV', to: pathname, isCurrent: true }] : []),
        ...(isDetail ? [{ label: 'Chi tiết Đánh giá CV', to: pathname, isCurrent: true }] : []),
      ];
    }
    if (pathname.startsWith('/interviews')) {
      const isList = pathname === '/interviews/list';
      const isDetail = !isList && pathname.includes('/interviews/') && pathname !== '/interviews';
      return [
        { label: 'Phiên phỏng vấn AI', to: '/interviews', isCurrent: !isList && !isDetail },
        ...(isList ? [{ label: 'Danh sách phiên phỏng vấn', to: pathname, isCurrent: true }] : []),
        ...(isDetail ? [{ label: 'Chi tiết Phiên phỏng vấn', to: pathname, isCurrent: true }] : []),
      ];
    }
    if (pathname.startsWith('/learning-monitor')) {
      const isList = pathname === '/learning-monitor/list';
      const isDetail = !isList && pathname.includes('/learning-monitor/') && pathname !== '/learning-monitor';
      return [
        { label: 'Theo dõi Học tập', to: '/learning-monitor', isCurrent: !isList && !isDetail },
        ...(isList ? [{ label: 'Danh sách học viên & tiến độ', to: pathname, isCurrent: true }] : []),
        ...(isDetail ? [{ label: 'Nhật ký Học tập Học viên', to: pathname, isCurrent: true }] : []),
      ];
    }
    if (pathname.startsWith('/knowledge') || pathname.startsWith('/rag-knowledge-hub')) {
      const isNewQuestion = pathname.endsWith('/questions/new');
      const isQuestionDetail = pathname.includes('/questions/') && !isNewQuestion;
      const isNewJd = pathname.endsWith('/jds/new');
      const isJdDetail = pathname.includes('/jds/') && !isNewJd;
      return [
        {
          label: 'Kho Tri Thức & Câu Hỏi',
          to: isNewJd || isJdDetail ? '/knowledge?tab=jds' : '/knowledge?tab=questions',
          isCurrent: !isNewQuestion && !isQuestionDetail && !isNewJd && !isJdDetail,
        },
        ...(isNewQuestion ? [{ label: 'Thêm câu hỏi phỏng vấn', to: pathname, isCurrent: true }] : []),
        ...(isQuestionDetail ? [{ label: 'Chỉnh sửa câu hỏi phỏng vấn', to: pathname, isCurrent: true }] : []),
        ...(isNewJd ? [{ label: 'Thêm JD mẫu mới', to: pathname, isCurrent: true }] : []),
        ...(isJdDetail ? [{ label: 'Chỉnh sửa JD mẫu', to: pathname, isCurrent: true }] : []),
      ];
    }
    if (pathname.startsWith('/flashcards')) {
      const isNewSet = pathname.includes('/flashcards/sets/new');
      const isSetDetail = pathname.includes('/flashcards/sets/') && !isNewSet;
      const isNewCard = pathname.endsWith('/flashcards/cards/new');
      const isCardDetail = pathname.includes('/flashcards/cards/') && !isNewCard;
      const isRoot = !isNewSet && !isSetDetail && !isNewCard && !isCardDetail;
      return [
        { label: 'Kho Flashcard', to: '/flashcards', isCurrent: isRoot },
        ...(isNewSet ? [{ label: 'Tạo bộ Flashcard mới', to: pathname, isCurrent: true }] : []),
        ...(isSetDetail ? [{ label: 'Chi tiết bộ thẻ Flashcard', to: pathname, isCurrent: true }] : []),
        ...(isNewCard ? [{ label: 'Thêm thẻ Flashcard mới', to: pathname, isCurrent: true }] : []),
        ...(isCardDetail ? [{ label: 'Chỉnh sửa thẻ Flashcard', to: pathname, isCurrent: true }] : []),
      ];
    }
    if (pathname.startsWith('/quizzes')) {
      const isSetDetail = pathname.includes('/quizzes/sets/');
      const isQuestionDetail = pathname.includes('/quizzes/questions/');
      return [
        { label: 'Ngân hàng đề Quiz', to: '/quizzes', isCurrent: !isSetDetail && !isQuestionDetail },
        ...(isSetDetail ? [{ label: 'Chi tiết bộ câu hỏi Quiz', to: pathname, isCurrent: true }] : []),
        ...(isQuestionDetail ? [{ label: 'Soạn thảo câu hỏi Quiz', to: pathname, isCurrent: true }] : []),
      ];
    }
    return [{ label: 'Quản trị Hệ thống', to: pathname, isCurrent: true }];
  }, [location.pathname]);

  return (
    <div ref={navRef} className="sticky top-0 z-40">
      {/* Main Top Header Navigation */}
      <header className="bg-[#172554] text-white border-b border-blue-900/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          {/* Left: Brand Logo */}
          <Link
            to="/dashboard"
            className="flex items-center text-white font-extrabold text-xl tracking-tighter select-none shrink-0"
          >
            <span>dev</span>
            <span className="text-[#60a5fa]">Ready</span>
            <span className="w-2 h-2 rounded-full bg-amber-400 ml-0.5 mb-2 inline-block" />
          </Link>

          {/* Center: Blue Navbar with White Rectangular Active Tab + Colored Bottom Border */}
          <nav className="hidden lg:flex flex-1 items-center justify-center h-full gap-8 xl:gap-14" aria-label="Main Navigation">
            {navItems.map((item) => {
              const active = isGroupActive(item);
              const isOpen = openDropdownId === item.id;

              if (item.to && !item.children) {
                return (
                  <NavLink
                    key={item.id}
                    to={item.to}
                    className={clsx(
                      'h-full inline-flex items-center px-3 border-b-[3px] text-[13px] transition-colors whitespace-nowrap',
                      active
                        ? 'bg-white text-[#172554] border-blue-500 font-bold'
                        : 'border-transparent text-blue-100/90 font-semibold hover:text-white hover:bg-white/10'
                    )}
                  >
                    {item.label}
                  </NavLink>
                );
              }

              return (
                <div key={item.id} className="relative h-full flex items-center">
                  <button
                    type="button"
                    onClick={() => setOpenDropdownId((prev) => (prev === item.id ? null : item.id))}
                    aria-expanded={isOpen}
                    className={clsx(
                      'h-full inline-flex items-center gap-1 px-3 border-b-[3px] text-[13px] transition-colors whitespace-nowrap cursor-pointer',
                      active || isOpen
                        ? 'bg-white text-[#172554] border-blue-500 font-bold'
                        : 'border-transparent text-blue-100/90 font-semibold hover:text-white hover:bg-white/10'
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={clsx(
                        'w-3.5 h-3.5 transition-transform duration-200',
                        isOpen && 'rotate-180'
                      )}
                    />
                  </button>

                  {isOpen && item.children && (
                    <div className="absolute left-0 top-full mt-1 w-64 rounded-2xl bg-white text-slate-900 border border-slate-200/95 shadow-xl shadow-slate-900/15 p-1.5 z-50 animate-fadeIn">
                      {item.children.map((sub) => {
                        const subActive = isSubItemActive(sub.to);
                        return (
                          <Link
                            key={sub.to}
                            to={sub.to}
                            onClick={() => setOpenDropdownId(null)}
                            className={clsx(
                              'block px-3.5 py-2.5 rounded-xl text-sm transition-colors',
                              subActive
                                ? 'bg-blue-50 text-blue-700 font-bold'
                                : 'text-slate-700 font-semibold hover:bg-slate-50 hover:text-slate-900'
                            )}
                          >
                            {sub.label}
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </nav>

          {/* Right: Logout + Mobile Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleLogout}
              title="Đăng xuất Quản trị viên"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 text-xs sm:text-sm font-semibold text-blue-100/90 hover:text-white hover:bg-white/10 rounded-lg transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Đăng xuất</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 lg:hidden transition cursor-pointer"
              aria-label="Mở menu điều hướng"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Collapsible Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-blue-900/60 bg-[#131f47] px-4 py-3 space-y-3 max-h-[75vh] overflow-y-auto">
            {navItems.map((item) => {
              if (item.to && !item.children) {
                return (
                  <NavLink
                    key={item.id}
                    to={item.to}
                    className={clsx(
                      'block px-3 py-2.5 border-l-[3px] text-sm',
                      isGroupActive(item)
                        ? 'bg-white text-[#172554] border-blue-500 font-bold'
                        : 'border-transparent text-blue-100 font-semibold hover:bg-white/10'
                    )}
                  >
                    {item.label}
                  </NavLink>
                );
              }

              return (
                <div key={item.id} className="space-y-1">
                  <div className="px-3 pt-1 text-[11px] font-extrabold uppercase tracking-wider text-blue-300/70">
                    {item.label}
                  </div>
                  {item.children?.map((sub) => {
                    const subActive = isSubItemActive(sub.to);
                    return (
                      <Link
                        key={sub.to}
                        to={sub.to}
                        className={clsx(
                          'block px-3 py-2 border-l-[3px] text-sm',
                          subActive
                            ? 'bg-white text-[#172554] border-blue-500 font-bold'
                            : 'border-transparent text-blue-100/85 font-semibold hover:bg-white/10 hover:text-white'
                        )}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              );
            })}

            <div className="pt-2 border-t border-blue-900/60">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2.5 text-sm font-bold text-rose-200 hover:bg-rose-500/20 rounded-lg cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Đăng xuất</span>
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Secondary Compact Breadcrumb Strip */}
      <div className="bg-white/95 backdrop-blur-md border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-semibold">
            <Link
              to="/dashboard"
              className="text-slate-600 hover:text-blue-600 transition font-bold"
            >
              devReady
            </Link>

            {breadcrumbData.map((item, index) => (
              <React.Fragment key={item.to + index}>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
                {item.isCurrent ? (
                  <span className="font-bold text-slate-900 truncate">{item.label}</span>
                ) : (
                  <Link
                    to={item.to}
                    className="text-slate-500 hover:text-blue-600 transition font-medium truncate"
                  >
                    {item.label}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>
      </div>
    </div>
  );
};
