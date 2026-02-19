/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'serif'],
        body: ['"DM Sans"', 'sans-serif'],
      },
      colors: {
        forest: {
          50: '#f0f7ee', 100: '#ddefd9', 200: '#bcdeb4',
          300: '#90c885', 400: '#65b058', 500: '#4a8c40',
          600: '#3a7032', 700: '#2d5828', 800: '#254621',
          900: '#1a2e18', 950: '#0f1a0e',
        },
        earth: { 400: '#c4956a', 500: '#a87550', 600: '#8a5e3c' },
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease forwards',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        fadeUp: { '0%': { opacity: 0, transform: 'translateY(16px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
}
