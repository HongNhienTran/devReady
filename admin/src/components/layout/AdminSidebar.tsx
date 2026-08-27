import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Video,
  Layers,
  HelpCircle,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import clsx from 'clsx';

interface AdminSidebarProps {
  isOpen: boolean;
  onCloseMobile?: () => void;
}

export const AdminSidebar: React.FC<AdminSidebarProps> = ({ isOpen, onCloseMobile }) => {
  const navItems = [
    {
      to: '/dashboard',
      label: 'Tổng quan (Dashboard)',
      icon: LayoutDashboard,
    },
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
      to: '/flashcards',
      label: 'Kho Flashcards',
      icon: Layers,
    },
    {
      to: '/quizzes',
      label: 'Ngân hàng đề Quiz',
      icon: HelpCircle,
    },
    {
      to: '/settings',
      label: 'Cấu hình Hệ thống',
      icon: Settings,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      {/* Sidebar Aside */}
      <aside
        className={clsx(
          'fixed top-0 left-0 bottom-0 z-50 w-64 bg-slate-900 border-r border-slate-800/80 flex flex-col justify-between transition-transform duration-300 ease-in-out lg:translate-x-0',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Brand Header */}
        <div>
          <div className="h-16 px-6 flex items-center gap-3 border-b border-slate-800/80">
            <div className="w-9 h-9 rounded-xl bg-brand-500/10 border border-brand-500/30 flex items-center justify-center">
              <img src="/devie_head.svg" alt="Devie AI Mascot" className="w-6 h-6 object-contain" />
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-base tracking-tight">devReady</span>
                <span className="px-1.5 py-0.5 rounded-md text-[10px] font-extrabold bg-brand-500/20 text-brand-400 border border-brand-500/30">
                  ADMIN
                </span>
              </div>
              <span className="text-[11px] text-slate-400">Control Panel</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1.5">
            <div className="px-3 pb-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
              Menu Quản Trị
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  className={({ isActive }) =>
                    clsx(
                      'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 group',
                      isActive
                        ? 'bg-brand-600 text-white shadow-md shadow-brand-600/20'
                        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/60'
                    )
                  }
                >
                  <Icon className="w-5 h-5 shrink-0 transition-transform group-hover:scale-110" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bottom System Status Badge */}
        <div className="p-4 border-t border-slate-800/80">
          <div className="p-3.5 rounded-2xl bg-slate-800/50 border border-slate-800 text-xs text-slate-400 space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                AI Engine
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Active
              </span>
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Gemini 2.5 Pro & Spring Boot Security v7
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
