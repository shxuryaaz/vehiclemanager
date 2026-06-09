/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0d0d14',
          secondary: '#13131f',
          card: '#1a1a2e',
          hover: '#1f1f33',
        },
        accent: {
          purple: '#7c3aed',
          purpleLight: '#9d5ffc',
          purpleDim: '#7c3aed22',
          pink: '#ec4899',
          blue: '#3b82f6',
          teal: '#14b8a6',
          orange: '#f97316',
        },
        text: {
          primary: '#f1f1f5',
          secondary: '#9898aa',
          muted: '#5a5a72',
        },
        border: {
          DEFAULT: '#2a2a40',
          light: '#3a3a55',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'car-zoom': {
          '0%': { transform: 'translateX(-120vw) scale(0.6)', opacity: '0' },
          '40%': { transform: 'translateX(0) scale(1)', opacity: '1' },
          '70%': { transform: 'translateX(0) scale(1)', opacity: '1' },
          '100%': { transform: 'translateX(120vw) scale(0.6)', opacity: '0' },
        },
        'wave-shift': {
          '0%, 100%': { transform: 'translateX(0)' },
          '50%': { transform: 'translateX(-80px)' },
        },
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 0px #7c3aed44' },
          '50%': { boxShadow: '0 0 32px #7c3aed88' },
        },
        'progress-fill': {
          '0%': { width: '0%' },
          '100%': { width: 'var(--progress-width)' },
        },
        'spin-slow': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
        'road-move': {
          '0%': { backgroundPositionX: '0px' },
          '100%': { backgroundPositionX: '-200px' },
        },
        'wheel-spin': {
          from: { transform: 'rotate(0deg)' },
          to: { transform: 'rotate(360deg)' },
        },
      },
      animation: {
        'car-zoom': 'car-zoom 2.8s cubic-bezier(0.4,0,0.2,1) forwards',
        'wave-shift': 'wave-shift 8s ease-in-out infinite',
        'fade-up': 'fade-up 0.6s ease forwards',
        'fade-in': 'fade-in 0.5s ease forwards',
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'spin-slow': 'spin-slow 3s linear infinite',
        'road-move': 'road-move 0.4s linear infinite',
        'wheel-spin': 'wheel-spin 0.5s linear infinite',
      },
    },
  },
  plugins: [],
}
