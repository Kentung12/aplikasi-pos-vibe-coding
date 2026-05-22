/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#E63946',
          dark: '#D62828',
          light: '#FF6B6B',
        },
        secondary: {
          DEFAULT: '#F4A261',
          light: '#E9C46A',
        },
        dark: {
          DEFAULT: '#1E293B',
          light: '#334155',
        },
        background: '#F8F9FA',
      },
    },
  },
  plugins: [],
};