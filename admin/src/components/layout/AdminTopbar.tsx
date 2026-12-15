import React, { useMemo } from 'react';
import { Menu, X, ChevronRight, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { useAdminAuthStore } from '@/store/adminAuthStore';

interface AdminTopbarProps {
  mobileSidebarOpen: boolean;
  onToggleMobileSidebar: () => void;
  sidebarCollapsed: boolean;
  onToggleDesktopSidebar: () => void;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({
  mobileSidebarOpen,
  onToggleMobileSidebar,
  sidebarCollapsed,
  onToggleDesktopSidebar,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAdminAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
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
    <header className="sticky top-0 z-40 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90">
      <div className="h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left: Mobile Sidebar Toggle + Brand + Breadcrumb */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onToggleMobileSidebar}
            className="p-2 -ml-1 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden transition cursor-pointer"
            aria-label="Mở menu điều hướng"
          >
            {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={onToggleDesktopSidebar}
            title={sidebarCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            aria-label={sidebarCollapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            className="hidden lg:inline-flex p-2 -ml-1 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition cursor-pointer"
          >
            {sidebarCollapsed ? (
              <PanelLeftOpen className="w-5 h-5" />
            ) : (
              <PanelLeftClose className="w-5 h-5" />
            )}
          </button>

          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-slate-900 font-extrabold text-xl tracking-tight select-none shrink-0"
          >
            <span>
              dev<span className="text-brand-600">Ready</span>
            </span>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200">
              Admin
            </span>
          </Link>

          <div className="hidden md:block h-5 w-px bg-slate-200 mx-1 shrink-0" />

          <nav
            aria-label="Breadcrumb"
            className="hidden md:flex items-center gap-1.5 text-sm min-w-0"
          >
            {breadcrumbData.map((item, index) => (
              <React.Fragment key={item.to + index}>
                {index > 0 && <ChevronRight className="w-4 h-4 text-slate-300 shrink-0" />}
                {item.isCurrent ? (
                  <span className="font-semibold text-slate-800 truncate">{item.label}</span>
                ) : (
                  <Link
                    to={item.to}
                    className="text-slate-500 hover:text-brand-600 transition font-medium truncate"
                  >
                    {item.label}
                  </Link>
                )}
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Right: Logout */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            title="Đăng xuất Quản trị viên"
            className="inline-flex items-center gap-2 px-3 py-2 text-sm font-medium text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl border border-transparent hover:border-rose-200 transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">Đăng xuất</span>
          </button>
        </div>
      </div>
    </header>
  );
};
