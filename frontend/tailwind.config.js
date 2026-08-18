/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#2563eb',
          600: '#1d4ed8', // Màu chữ 'Ready' chuẩn từ logo_devReady.svg
          700: '#1e40af',
          800: '#1e3a8a',
          900: '#172554',
          950: '#0f172a',
        },
        devie: {
          gold: '#f59e0b', // Màu chấm tròn AI và bóng đèn ăng-ten Devie
          amber: '#fbbf24',
          cyan: '#38bdf8', // Mắt điện tử phát sáng của Devie
          navy: '#1e3a8a',
          purple: '#6366f1',
          rose: '#f43f5e', // Má hồng công nghệ
        },
        dark: {
          bg: '#0b0f19',
          surface: '#0f172a',
          card: '#1e293b',
          border: '#334155',
          muted: '#94a3b8',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2.5s infinite ease-in-out',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: '0.6', transform: 'scale(1)' },
          '50%': { opacity: '1', transform: 'scale(1.05)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        }
      }
    },
  },
  plugins: [],
};
