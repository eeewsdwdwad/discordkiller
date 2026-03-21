/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          900: '#4C1D95',
          800: '#5B21B6',
          700: '#6D28D9',
          600: '#7C3AED',
          500: '#8B5CF6',
          400: '#A78BFA',
          300: '#C4B5FD',
          200: '#DDD6FE',
          100: '#EDE9FE',
          DEFAULT: '#7C3AED',
        },
        background: {
          primary: '#1E1B2E',
          secondary: '#2D2A3E',
          tertiary: '#3A3650',
          hover: '#4A4560',
          active: '#5A5470',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#B4B0C8',
          muted: '#6B6880',
          disabled: '#4A4560',
        },
        border: {
          primary: '#4A4560',
          secondary: '#3A3650',
          focus: '#7C3AED',
        },
        success: {
          600: '#059669',
          500: '#10B981',
          400: '#34D399',
        },
        warning: {
          600: '#D97706',
          500: '#F59E0B',
          400: '#FBBF24',
        },
        error: {
          600: '#DC2626',
          500: '#EF4444',
          400: '#F87171',
        },
        info: {
          600: '#2563EB',
          500: '#3B82F6',
          400: '#60A5FA',
        },
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}
