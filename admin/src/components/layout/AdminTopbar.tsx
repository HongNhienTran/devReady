import React, { useMemo } from 'react';
import { Menu, ChevronRight } from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';

interface AdminTopbarProps {
  onToggleSidebar: () => void;
}

export const AdminTopbar: React.FC<AdminTopbarProps> = ({
  onToggleSidebar,
}) => {
  const location = useLocation();

  // Ẩn Topbar trên trang chi tiết / tạo mới Flashcard và Quiz vì các trang này đã có header và breadcrumb riêng
  // if (
  //   location.pathname.startsWith('/flashcards/sets/') ||
  //   location.pathname.startsWith('/quizzes/sets/')
  // ) {
  //   return null;
  // }

  // Dynamic Route Breadcrumb based on current path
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
      const isDetail = pathname.includes('/cv-evaluations/') && pathname !== '/cv-evaluations';
      return [
        { label: 'Lượt phân tích CV', to: '/cv-evaluations', isCurrent: !isDetail },
        ...(isDetail ? [{ label: 'Chi tiết Đánh giá CV', to: pathname, isCurrent: true }] : []),
      ];
    }

    if (pathname.startsWith('/interviews')) {
      const isDetail = pathname.includes('/interviews/') && pathname !== '/interviews';
      return [
        { label: 'Phiên phỏng vấn AI', to: '/interviews', isCurrent: !isDetail },
        ...(isDetail ? [{ label: 'Chi tiết Phiên phỏng vấn', to: pathname, isCurrent: true }] : []),
      ];
    }

    if (pathname.startsWith('/learning-monitor')) {
      return [{ label: 'Theo dõi Học tập', to: '/learning-monitor', isCurrent: true }];
    }

    if (pathname.startsWith('/knowledge') || pathname.startsWith('/rag-knowledge-hub')) {
      const isNewQuestion = pathname.endsWith('/questions/new');
      const isQuestionDetail = pathname.includes('/questions/') && !isNewQuestion;
      return [
        {
          label: 'Kho Tri Thức & Câu Hỏi',
          to: '/knowledge?tab=questions',
          isCurrent: !isNewQuestion && !isQuestionDetail,
        },
        ...(isNewQuestion
          ? [{ label: 'Thêm câu hỏi phỏng vấn', to: pathname, isCurrent: true }]
          : []),
        ...(isQuestionDetail
          ? [{ label: 'Chỉnh sửa câu hỏi phỏng vấn', to: pathname, isCurrent: true }]
          : []),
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
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200/90 px-5 sm:px-7 lg:px-8 flex items-center justify-between transition-colors shadow-2xs">
      {/* Left: Mobile Toggle & Dynamic Route Breadcrumb Link */}
      <div className="flex items-center gap-3.5">
        {/* Mobile menu toggle */}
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
    </header>
  );
};
