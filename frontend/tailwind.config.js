/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          green: '#58CC02',
          greenDark: '#46A302',
          blue: '#1CB0F6',
          blueDark: '#1899D6',
          gold: '#FFC800',
          goldDark: '#E5A400',
          red: '#FF4B4B',
          redDark: '#EA2B2B',
          purple: '#CE82FF',
          purpleDark: '#A560E8',
        },
      },
      fontFamily: {
        sans: ['"Nunito"', '"Noto Sans JP"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
