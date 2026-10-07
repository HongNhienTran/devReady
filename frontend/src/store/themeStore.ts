import { create } from 'zustand';

type ThemeMode = 'light';

interface ThemeState {
  theme: ThemeMode;
  toggleTheme: () => void;
  setTheme: (theme: ThemeMode) => void;
}

export const useThemeStore = create<ThemeState>((set) => {
  // Đảm bảo loại bỏ class dark và dọn dẹp localStorage
  if (typeof window !== 'undefined') {
    localStorage.removeItem('theme');
    document.documentElement.classList.remove('dark');
  }

  return {
    theme: 'light',
    toggleTheme: () => {
      document.documentElement.classList.remove('dark');
      set({ theme: 'light' });
    },
    setTheme: () => {
      document.documentElement.classList.remove('dark');
      set({ theme: 'light' });
    },
  };
});
