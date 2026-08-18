import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Bot, 
  FileText, 
  Layers, 
  HelpCircle, 
  Flame, 
  Settings, 
  ShieldCheck
} from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export const Sidebar: React.FC = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'ADMIN';

  const menuItems = [
    { name: 'Tổng Quan', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Luyện Phỏng Vấn AI', path: '/interview', icon: Bot, highlight: true },
    { name: 'Quản Lý & Phân Tích CV', path: '/resume', icon: FileText },
    { name: 'Bộ Thẻ Flashcard', path: '/flashcards', icon: Layers },
    { name: 'Thi Trắc Nghiệm (Quiz)', path: '/quizzes', icon: HelpCircle },
    { name: 'Thử Thách Hàng Ngày', path: '/challenges', icon: Flame, badge: 'Streak' },
  ];

  const adminItems = [
    { name: 'Quản Trị Hệ Thống', path: '/admin', icon: ShieldCheck },
    { name: 'Ngân Hàng Câu Hỏi', path: '/admin/questions', icon: Settings },
  ];

  return (
    <aside className="w-64 border-r border-slate-800/80 bg-[#090d16]/90 flex flex-col h-[calc(100vh-4rem)] sticky top-16 select-none">
      <div className="p-4 flex-1 space-y-6 overflow-y-auto">
        {/* Main Navigation */}
        <div className="space-y-1">
          <p className="px-3 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Rèn Luyện Kỹ Năng
          </p>
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive
                      ? 'bg-gradient-to-r from-brand-500/20 to-devie-indigo/20 text-brand-400 border border-brand-500/30'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Admin Navigation (Nếu có quyền) */}
        {isAdmin && (
          <div className="space-y-1 pt-4 border-t border-slate-800">
            <p className="px-3 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Quản Trị Viên
            </p>
            {adminItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-red-500/15 text-red-400 border border-red-500/30'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </NavLink>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer / Quick Streak Box */}
      <div className="p-4 border-t border-slate-800/80">
        <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-500/10 via-brand-500/10 to-devie-purple/10 border border-amber-500/20">
          <div className="flex items-center gap-2 text-amber-400 font-semibold text-xs mb-1">
            <Flame className="w-4 h-4 animate-bounce" />
            <span>Chuỗi rèn luyện</span>
          </div>
          <p className="text-xs text-slate-400">
            Hãy hoàn thành 1 bài Quiz hoặc Flashcard hôm nay để duy trì Streak!
          </p>
        </div>
      </div>
    </aside>
  );
};
