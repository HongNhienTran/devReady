import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuthStore } from '@/store/adminAuthStore';

export const AdminProtectedRoute: React.FC = () => {
  const { isAuthenticated, admin } = useAdminAuthStore();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Ensure role is ADMIN
  if (admin && admin.role !== 'ADMIN') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white p-4">
        <div className="max-w-md w-full text-center space-y-4 p-8 rounded-3xl bg-slate-900 border border-slate-800">
          <div className="w-12 h-12 mx-auto rounded-full bg-rose-500/10 text-rose-500 flex items-center justify-center font-bold text-xl">
            !
          </div>
          <h2 className="text-xl font-bold">Không có quyền truy cập</h2>
          <p className="text-sm text-slate-400">
            Tài khoản của bạn không có quyền Quản trị viên (ADMIN). Vui lòng đăng nhập bằng tài khoản Quản trị.
          </p>
        </div>
      </div>
    );
  }

  return <Outlet />;
};
