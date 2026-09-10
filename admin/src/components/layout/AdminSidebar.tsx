import React from 'react';
import { NavLink } from 'react-router-dom';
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
} from 'lucide-react';
import clsx from 'clsx';

interface AdminSidebarProps {
  isOpen: boolean;
  onCloseMobile?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, onCloseMobile }) => {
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
          'fixed top-0 left-0 bottom-0 z-50 w-64 bg-[#172554] border-r border-[#1e40af]/30 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0 shadow-lg',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Brand Header - Exact Frontend Logo */}
          <div className="h-16 px-6 flex items-center border-b border-[#1e40af]/30 shrink-0">
            <div className="flex items-center text-white font-extrabold text-2xl tracking-tighter select-none">
              <span>dev</span>
              <span className="text-[#60a5fa]">Ready</span>
              <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-[#FFC107] to-[#F59E0B] ml-0.5 mb-2.5 shadow-sm shadow-amber-500/50 inline-block" />
            </div>
          </div>

          {/* Grouped Navigation Links with Generous Spacing */}
          <nav className="p-3.5 space-y-8 flex-1">
            {navGroups.map((group, groupIdx) => (
              <div key={groupIdx} className="space-y-1.5">
                {/* Group Title - Frontend Blue Accent Tint */}
                <div className="px-3 pt-1 pb-1.5 text-[11px] font-extrabold text-[#93c5fd]/70 uppercase tracking-wider">
                  {group.title}
                </div>

                {/* Group Items */}
                <div className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        onClick={onCloseMobile}
                        className={({ isActive }) =>
                          clsx(
                            'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150 group',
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
                            <span>{item.label}</span>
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

        {/* Bottom Section: Settings Fixed at the very bottom */}
        <div className="p-3 border-t border-[#1e40af]/30 shrink-0 bg-[#0f172a]/40">
          <NavLink
            to="/settings"
            onClick={onCloseMobile}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-all duration-150 group',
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
                <span>Cài đặt Hệ thống</span>
              </>
            )}
          </NavLink>
        </div>
      </aside>
    </>
  );
};
