import React from 'react';
import { Outlet } from 'react-router-dom';
import { AdminTopbar } from './AdminTopbar';

export const AdminLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-900 flex flex-col">
      <AdminTopbar />

      {/* Full-width Main Content Area */}
      <main className="flex-1 w-full max-w-[1600px] mx-auto p-4 sm:p-6 lg:p-8 animate-fadeIn">
        <Outlet />
      </main>
    </div>
  );
};
