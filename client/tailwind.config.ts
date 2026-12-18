import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './index.html',
    './src/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        // Nestora brand palette
        brand: {
          50:  '#f0f4ff',
          100: '#e0eaff',
          200: '#c7d7fe',
          300: '#a4bafd',
          400: '#8098f9',
          500: '#6475f3',   // primary
          600: '#4f56e8',
          700: '#4245d4',
          800: '#3639aa',
          900: '#313587',
          950: '#1e1f52',
        },
        accent: {
          500: '#f97316',   // orange accent for emergency badges
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
