/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#16a34a',
          lime: '#84cc16',
          orange: '#f97316',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        glow: '0 8px 24px -6px rgba(22, 163, 74, 0.28)',
        card: '0 2px 12px -2px rgba(24, 24, 27, 0.06)',
      },
    },
  },
  plugins: [],
};
