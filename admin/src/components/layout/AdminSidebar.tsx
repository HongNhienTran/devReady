import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import clsx from 'clsx';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  FileCheck2,
  GraduationCap,
  Briefcase,
  HelpCircle,
  Layers,
  BookOpen,
  ClipboardList,
  ListChecks,
  X,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';

interface SidebarItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  matchPaths?: string[];
}

interface SidebarSection {
  id: string;
  title: string;
  items: SidebarItem[];
}

const SIDEBAR_SECTIONS: SidebarSection[] = [
  {
    id: 'overview',
    title: 'Tổng quan',
    items: [
      {
        to: '/dashboard',
        label: 'Tổng quan hệ thống',
        icon: LayoutDashboard,
        matchPaths: ['/dashboard', '/'],
      },
    ],
  },
  {
    id: 'users',
    title: 'Hoạt động người dùng',
    items: [
      {
        to: '/candidates',
        label: 'Quản lý Ứng viên',
        icon: Users,
      },
      {
        to: '/interviews',
        label: 'Phiên phỏng vấn AI',
        icon: MessageSquare,
      },
      {
        to: '/cv-evaluations',
        label: 'Lượt phân tích CV',
        icon: FileCheck2,
      },
      {
        to: '/learning-monitor',
        label: 'Theo dõi Học tập',
        icon: GraduationCap,
      },
    ],
  },
  {
    id: 'knowledge',
    title: 'Kho Tri Thức',
    items: [
      {
        to: '/knowledge?tab=jds',
        label: 'JD Mẫu Luyện Tập',
        icon: Briefcase,
        matchPaths: ['/knowledge', '/rag-knowledge-hub'],
      },
      {
        to: '/knowledge?tab=questions',
        label: 'Ngân Hàng Câu Hỏi',
        icon: HelpCircle,
        matchPaths: ['/knowledge', '/rag-knowledge-hub'],
      },
    ],
  },
  {
    id: 'learning',
    title: 'Học tập',
    items: [
      {
        to: '/flashcards?tab=sets',
        label: 'Bộ thẻ Flashcard',
        icon: Layers,
      },
      {
        to: '/flashcards?tab=cards',
        label: 'Kho thẻ Flashcard lẻ',
        icon: BookOpen,
      },
      {
        to: '/quizzes?tab=sets',
        label: 'Bộ đề trắc nghiệm',
        icon: ClipboardList,
      },
      {
        to: '/quizzes?tab=questions',
        label: 'Kho câu hỏi Quiz lẻ',
        icon: ListChecks,
      },
    ],
  },
];

interface AdminSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
}) => {
  const location = useLocation();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileOpen) {
        onCloseMobile();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const isItemActive = (item: SidebarItem) => {
    const [path, query] = item.to.split('?');
    const pathname = location.pathname;

    if (item.to === '/dashboard') {
      return pathname === '/' || pathname.startsWith('/dashboard');
    }

    const matchesPath = item.matchPaths
      ? item.matchPaths.some((p) => (p === '/' ? pathname === '/' : pathname.startsWith(p)))
      : pathname.startsWith(path);

    if (!matchesPath) return false;
    if (!query) return true;

    const targetParams = new URLSearchParams(query);
    const currentParams = new URLSearchParams(location.search);
    const targetTab = targetParams.get('tab');
    const currentTab = currentParams.get('tab');

    if (path === '/knowledge') {
      if (pathname.includes('/questions/')) return targetTab === 'questions';
      if (pathname.includes('/jds/')) return targetTab === 'jds';
      return (currentTab || 'jds') === targetTab;
    }
    if (path === '/flashcards') {
      if (pathname.includes('/flashcards/cards/')) return targetTab === 'cards';
      if (pathname.includes('/flashcards/sets/')) return targetTab === 'sets';
      return (currentTab || 'sets') === targetTab;
    }
    if (path === '/quizzes') {
      if (pathname.includes('/quizzes/questions/')) return targetTab === 'questions';
      if (pathname.includes('/quizzes/sets/')) return targetTab === 'sets';
      return (currentTab || 'sets') === targetTab;
    }

    return true;
  };

  const renderNavContent = (isCollapsed: boolean, onItemClick?: () => void) => (
    <nav
      className={clsx(
        'flex-1 overflow-y-auto py-5',
        isCollapsed ? 'px-2 space-y-4' : 'px-3 space-y-6'
      )}
      aria-label="Menu quản trị"
    >
      {SIDEBAR_SECTIONS.map((section, sectionIdx) => (
        <div key={section.id}>
          {isCollapsed ? (
            sectionIdx > 0 && <div className="my-2 mx-2 border-t border-slate-100" />
          ) : (
            <div className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {section.title}
            </div>
          )}
          <div className="space-y-1">
            {section.items.map((item) => {
              const active = isItemActive(item);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onItemClick}
                  title={isCollapsed ? item.label : undefined}
                  className={clsx(
                    'group flex items-center rounded-xl text-sm transition-colors',
                    isCollapsed ? 'justify-center px-2 py-2.5' : 'gap-3 px-3 py-2.5',
                    active
                      ? 'bg-brand-50 text-brand-700 border border-brand-200 font-semibold'
                      : 'text-slate-600 border border-transparent font-medium hover:bg-slate-50 hover:text-slate-900'
                  )}
                >
                  <Icon
                    className={clsx(
                      'w-4 h-4 shrink-0 transition-colors',
                      active
                        ? 'text-brand-600'
                        : 'text-slate-400 group-hover:text-slate-600'
                    )}
                  />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside
        className={clsx(
          'hidden lg:flex shrink-0 border-r border-slate-200 bg-white/95 flex-col h-[calc(100vh-4rem)] sticky top-16 transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-64'
        )}
      >
        {renderNavContent(collapsed)}
        <div
          className={clsx(
            'border-t border-slate-100 flex items-center shrink-0',
            collapsed ? 'p-2 justify-center' : 'px-3 py-2.5 justify-between'
          )}
        >
          {!collapsed && (
            <span className="text-xs text-slate-400 font-medium pl-1">
              devReady Admin
            </span>
          )}
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            aria-label={collapsed ? 'Mở rộng menu' : 'Thu gọn menu'}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        </div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-72 max-w-[85vw] bg-white border-r border-slate-200 h-full flex flex-col shadow-xl z-10 animate-fadeIn">
            <div className="h-16 px-4 border-b border-slate-200 flex items-center justify-between shrink-0">
              <Link
                to="/dashboard"
                onClick={onCloseMobile}
                className="flex items-center gap-2 font-extrabold text-xl tracking-tight text-slate-900"
              >
                <span>
                  dev<span className="text-brand-600">Ready</span>
                </span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-brand-50 text-brand-700 border border-brand-200">
                  Admin
                </span>
              </Link>
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition cursor-pointer"
                aria-label="Đóng menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavContent(false, onCloseMobile)}
          </aside>
        </div>
      )}
    </>
  );
};
