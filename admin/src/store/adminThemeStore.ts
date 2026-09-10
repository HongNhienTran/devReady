import { create } from 'zustand';

interface AdminThemeState {
  isDark: boolean;
  toggleTheme: () => void;
}

// Light mode is now the sole standard theme for Admin ERP
export const useAdminThemeStore = create<AdminThemeState>(() => {
  document.documentElement.classList.remove('dark');
  localStorage.setItem('devready_admin_theme', 'light');

  return {
    isDark: false,
    toggleTheme: () => {
      // Kept for backward compatibility, strictly enforcing light mode
      document.documentElement.classList.remove('dark');
      localStorage.setItem('devready_admin_theme', 'light');
    },
  };
});
