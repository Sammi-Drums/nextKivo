/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // ── Surfaces (your --bg / --s1..s3) ──
        bg: '#07101E',
        s1: '#0D1829',
        s2: '#152133',
        s3: '#1C2B42',

        // ── Brand primary (your --pr / --prd / --prf) ──
        primary: {
          DEFAULT: '#00D46A',
          dark: '#00A854',
          faint: 'rgba(0,212,106,.12)',
        },

        // ── Status colors ──
        warn: {
          DEFAULT: '#FFB800',
          faint: 'rgba(255,184,0,.12)',
        },
        danger: {
          DEFAULT: '#FF4757',
          faint: 'rgba(255,71,87,.12)',
        },
        info: {
          DEFAULT: '#2196F3',
          faint: 'rgba(33,150,243,.12)',
        },
        purple: {
          DEFAULT: '#8B5CF6',
          faint: 'rgba(139,92,246,.12)',
        },

        // ── Text colors (your --tx / --t2 / --t3) ──
        tx: '#EDF2FF',
        t2: '#8896AE',
        t3: '#3E5170',

        // ── Borders ──
        br: 'rgba(255,255,255,.065)',
        br2: 'rgba(255,255,255,.12)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'sans-serif'],
      },
      borderRadius: {
        r: '10px',
        rl: '16px',
        rx: '20px',
      },
      transitionTimingFunction: {
        smooth: 'cubic-bezier(.4,0,.2,1)',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0, transform: 'translateY(8px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(20px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        dotPulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: 1 },
          '50%': { transform: 'scale(1.4)', opacity: 0.6 },
        },
      },
      animation: {
        'fade-in': 'fadeIn .35s cubic-bezier(.4,0,.2,1)',
        'slide-up': 'slideUp .3s cubic-bezier(.32,.72,0,1)',
        'dot-pulse': 'dotPulse 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
