// tailwind.config.js
const themeColor = (shade) => `rgb(var(--theme-${shade}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        sidebar: { light: '#F8F9FA', dark: '#343A40' },
        primary: '#FF4B4B',
        // « Couleur du thème » choisie par l'utilisateur (variables CSS définies dans ThemeContext)
        theme: {
          50: themeColor(50),
          100: themeColor(100),
          200: themeColor(200),
          300: themeColor(300),
          400: themeColor(400),
          500: themeColor(500),
          600: themeColor(600),
          700: themeColor(700),
          800: themeColor(800),
        },
      },
      keyframes: {
        menuItem: { '0%': { opacity: '0', transform: 'translateY(-6px)' }, '100%': { opacity: '1', transform: 'translateY(0)' } },
        blink: { '0%, 49%': { opacity: '1' }, '50%, 100%': { opacity: '0' } },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-14px)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translate(0, 0) scale(1)' },
          '50%': { transform: 'translate(24px, -30px) scale(1.08)' },
        },
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%, 60%': { transform: 'translateX(-6px)' },
          '40%, 80%': { transform: 'translateX(6px)' },
        },
        kenburns: {
          '0%': { transform: 'scale(1) translate(0, 0)' },
          '100%': { transform: 'scale(1.12) translate(-2%, -2%)' },
        },
        pulseRing: {
          '0%': { transform: 'scale(0.8)', opacity: '0.6' },
          '100%': { transform: 'scale(1.9)', opacity: '0' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        marquee: { from: { transform: 'translateX(0)' }, to: { transform: 'translateX(-50%)' } },
      },
      animation: {
        'menu-item': 'menuItem 0.28s ease-out both',
        blink: 'blink 1s steps(1) infinite',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'floatSlow 14s ease-in-out infinite',
        shake: 'shake 0.45s ease-in-out',
        kenburns: 'kenburns 14s ease-in-out infinite alternate',
        'pulse-ring': 'pulseRing 2.4s ease-out infinite',
        'gradient-shift': 'gradientShift 10s ease infinite',
        marquee: 'marquee 40s linear infinite',
      },
    },
  },
  plugins: [],
};
