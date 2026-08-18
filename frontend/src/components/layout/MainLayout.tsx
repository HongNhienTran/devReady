import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { Footer } from './Footer';

export const MainLayout: React.FC = () => {
  const location = useLocation();
  const isLandingOrAuth = ['/', '/login', '/register', '/forgot-password', '/reset-password', '/verify-email'].includes(location.pathname);

  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-[#0b0f19] text-slate-900 dark:text-slate-100 relative selection:bg-brand-500 selection:text-white transition-colors">
      {/* Subtle Background Ambient Lights */}
      <div className="fixed top-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-brand-500/5 dark:bg-brand-600/10 blur-[120px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-amber-500/5 dark:bg-devie-purple/10 blur-[140px] pointer-events-none" />

      {/* Top Navbar */}
      <Navbar />

      {/* Main Body */}
      <div className="flex-1 flex w-full max-w-7xl mx-auto">
        {!isLandingOrAuth && <Sidebar />}
        <main className={`flex-1 min-w-0 p-4 sm:p-6 lg:p-8 ${!isLandingOrAuth ? 'overflow-y-auto' : ''}`}>
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      {isLandingOrAuth && <Footer />}
    </div>
  );
};
