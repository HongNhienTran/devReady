import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Video,
  FileText,
  Layers,
  HelpCircle,
  GraduationCap,
  BrainCircuit,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
} from 'lucide-react';
import clsx from 'clsx';
import { useAdminAuthStore } from '@/store/adminAuthStore';

interface AdminSidebarProps {
  isOpen: boolean;
  onCloseMobile?: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({
  isOpen,
  onCloseMobile,
  isCollapsed = false,
  onToggleCollapse,
}) => {
  const navigate = useNavigate();
  const { logout } = useAdminAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Functional navigation groups requested by user
  const navGroups = [
    {
      title: 'TỔNG QUAN',
      items: [
        {
          to: '/dashboard',
          label: 'Tổng quan',
          icon: LayoutDashboard,
        },
      ],
    },
    {
      title: 'HOẠT ĐỘNG NGƯỜI DÙNG',
      items: [
        {
          to: '/candidates',
          label: 'Quản lý Ứng viên',
          icon: Users,
        },
        {
          to: '/interviews',
          label: 'Phiên phỏng vấn AI',
          icon: Video,
        },
        {
          to: '/cv-evaluations',
          label: 'Lượt phân tích CV',
          icon: FileText,
        },
        {
          to: '/learning-monitor',
          label: 'Theo dõi Học tập',
          icon: GraduationCap,
        },
      ],
    },
    {
      title: 'KHO TRI THỨC AI (RAG)',
      items: [
        {
          to: '/knowledge',
          label: 'Kho Tri thức RAG',
          icon: BrainCircuit,
        },
      ],
    },
    {
      title: 'HỌC TẬP & KHO ĐỀ',
      items: [
        {
          to: '/flashcards',
          label: 'Kho Flashcards',
          icon: Layers,
        },
        {
          to: '/quizzes',
          label: 'Ngân hàng đề Quiz',
          icon: HelpCircle,
        },
      ],
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Aside - Frontend Brand Dark Blue (#172554) Theme */}
      <aside
        className={clsx(
          'fixed top-0 left-0 bottom-0 z-50 bg-[#172554] border-r border-[#1e40af]/30 flex flex-col justify-between transition-all duration-300 ease-in-out lg:translate-x-0 shadow-lg select-none',
          isOpen ? 'translate-x-0' : '-translate-x-full',
          isCollapsed ? 'w-64 lg:w-20' : 'w-64'
        )}
      >
        <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
          {/* Brand Header */}
          <div
            className={clsx(
              'h-16 border-b border-[#1e40af]/30 shrink-0 flex items-center transition-all duration-300',
              isCollapsed ? 'px-2 lg:justify-center' : 'px-4 justify-between'
            )}
          >
            {isCollapsed ? (
              <button
                type="button"
                onClick={onToggleCollapse}
                className="hidden lg:flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 text-white transition-all group cursor-pointer"
                title="Mở rộng thanh bên"
                aria-label="Mở rộng thanh bên"
              >
                <div className="flex items-center text-white font-extrabold text-base tracking-tight">
                  <span>d</span>
                  <span className="text-[#60a5fa]">R</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400 ml-0.5" />
                </div>
                <PanelLeftOpen className="w-3.5 h-3.5 text-blue-300 group-hover:text-white" />
              </button>
            ) : (
              <>
                <div className="flex items-center text-white font-extrabold text-2xl tracking-tighter select-none">
                  <span>dev</span>
                  <span className="text-[#60a5fa]">Ready</span>
                  <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-[#FFC107] to-[#F59E0B] ml-0.5 mb-2.5 shadow-sm shadow-amber-500/50 inline-block" />
                </div>

                {onToggleCollapse && (
                  <button
                    type="button"
                    onClick={onToggleCollapse}
                    className="hidden lg:flex items-center justify-center p-2 rounded-xl text-blue-200/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                    title="Thu gọn thanh bên qua trái"
                    aria-label="Thu gọn thanh bên"
                  >
                    <PanelLeftClose className="w-4.5 h-4.5" />
                  </button>
                )}
              </>
            )}

            {/* Mobile view brand logo */}
            <div className="flex lg:hidden items-center text-white font-extrabold text-2xl tracking-tighter">
              <span>dev</span>
              <span className="text-[#60a5fa]">Ready</span>
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400 ml-0.5 mb-2.5 inline-block" />
            </div>
          </div>

          {/* Grouped Navigation Links */}
          <nav className={clsx('p-3 space-y-6 flex-1 transition-all', isCollapsed && 'lg:px-2 lg:space-y-4')}>
            {navGroups.map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-1">
                {/* Group Title */}
                {isCollapsed ? (
                  <div className="hidden lg:block my-2 border-t border-white/10" />
                ) : (
                  <div className="px-3 pt-1 pb-1.5 text-[11px] font-extrabold text-[#93c5fd]/70 uppercase tracking-wider truncate">
                    {group.title}
                  </div>
                )}

                {/* Group Items */}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={onCloseMobile}
                        title={item.label}
                        className={({ isActive }) =>
                          clsx(
                            'flex items-center rounded-xl font-semibold transition-all duration-150 group',
                            isCollapsed
                              ? 'lg:justify-center lg:px-0 lg:py-2.5 lg:w-11 lg:h-11 lg:mx-auto px-3.5 py-2.5 gap-3 text-[13.5px]'
                              : 'gap-3 px-3.5 py-2.5 text-[13.5px]',
                            isActive
                              ? 'bg-[#2563eb] text-white font-bold shadow-md shadow-blue-950/40 border border-blue-400/30'
                              : 'text-blue-100/80 hover:text-white hover:bg-white/10'
                          )
                        }
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={clsx(
                                'w-4.5 h-4.5 shrink-0 transition-colors',
                                isActive ? 'text-white' : 'text-blue-300/70 group-hover:text-white'
                              )}
                            />
                            <span
                              className={clsx(
                                'truncate transition-opacity duration-200',
                                isCollapsed && 'lg:hidden'
                              )}
                            >
                              {item.label}
                            </span>
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Section: Settings & Logout */}
        <div
          className={clsx(
            'p-3 border-t border-[#1e40af]/30 shrink-0 bg-[#0f172a]/40 flex flex-col gap-1.5',
            isCollapsed && 'lg:px-2'
          )}
        >
          {/* Cài đặt Hệ thống */}
          <NavLink
            to="/settings"
            onClick={onCloseMobile}
            title="Cài đặt Hệ thống"
            className={({ isActive }) =>
              clsx(
                'flex items-center rounded-xl font-semibold transition-all duration-150 group',
                isCollapsed
                  ? 'lg:justify-center lg:px-0 lg:py-2.5 lg:w-11 lg:h-11 lg:mx-auto px-3.5 py-2.5 gap-3 text-[13.5px]'
                  : 'gap-3 px-3.5 py-2.5 text-[13.5px]',
                isActive
                  ? 'bg-[#2563eb] text-white font-bold shadow-md shadow-blue-950/40 border border-blue-400/30'
                  : 'text-blue-100/80 hover:text-white hover:bg-white/10'
              )
            }
          >
            {({ isActive }) => (
              <>
                <Settings
                  className={clsx(
                    'w-4.5 h-4.5 shrink-0 transition-colors',
                    isActive ? 'text-white' : 'text-blue-300/70 group-hover:text-white'
                  )}
                />
                <span
                  className={clsx(
                    'truncate transition-opacity duration-200',
                    isCollapsed && 'lg:hidden'
                  )}
                >
                  Cài đặt Hệ thống
                </span>
              </>
            )}
          </NavLink>

          {/* Đăng xuất Hệ thống */}
          <button
            type="button"
            onClick={handleLogout}
            title="Đăng xuất Quản trị viên"
            className={clsx(
              'flex items-center rounded-xl font-semibold transition-all duration-150 group text-rose-300/80 hover:text-rose-100 hover:bg-rose-500/20 cursor-pointer',
              isCollapsed
                ? 'lg:justify-center lg:px-0 lg:py-2.5 lg:w-11 lg:h-11 lg:mx-auto px-3.5 py-2.5 gap-3 text-[13.5px]'
                : 'gap-3 px-3.5 py-2.5 text-[13.5px] w-full'
            )}
          >
            <LogOut className="w-4.5 h-4.5 shrink-0 text-rose-400/80 group-hover:text-rose-200 transition-colors" />
            <span
              className={clsx(
                'truncate transition-opacity duration-200',
                isCollapsed && 'lg:hidden'
              )}
            >
              Đăng xuất
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};


