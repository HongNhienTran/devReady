import { create } from 'zustand';

interface AdminThemeState {
  isDark: boolean;
  toggleTheme: () => void;
}

export const useAdminThemeStore = create<AdminThemeState>((set) => {
  const storedTheme = localStorage.getItem('devready_admin_theme');
  const initialDark = storedTheme ? storedTheme === 'dark' : true; // Default dark for admin dashboard

  if (initialDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }

  return {
    isDark: initialDark,
    toggleTheme: () =>
      set((state) => {
        const nextDark = !state.isDark;
        if (nextDark) {
          document.documentElement.classList.add('dark');
          localStorage.setItem('devready_admin_theme', 'dark');
        } else {
          document.documentElement.classList.remove('dark');
          localStorage.setItem('devready_admin_theme', 'light');
        }
        return { isDark: nextDark };
      }),
  };
});
