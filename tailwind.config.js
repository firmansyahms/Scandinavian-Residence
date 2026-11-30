/** @type {import('tailwindcss').Config} */
// Semua warna diambil dari CSS variable (lihat src/index.css) agar tema terang/gelap bisa ditukar.
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: v('bg'),
        card: v('card'),
        line: v('line'),
        ink: v('ink'),
        muted: v('muted'),
        body: v('body'),
        subtle: v('subtle'),
        sand: v('sand'),
        faint: v('faint'),
        placeholder: v('placeholder'),
        onaccent: v('onaccent'),
        fjord: { DEFAULT: v('fjord'), dark: v('fjord-dark'), light: v('fjord-light') },
        sage: { DEFAULT: v('sage'), light: v('sage-light') },
        wood: { DEFAULT: v('wood'), light: v('wood-light'), ink: v('wood-ink') },
        success: { DEFAULT: v('success'), bg: v('success-bg'), dark: v('success-dark') },
        warning: { DEFAULT: v('warning'), bg: v('warning-bg') },
        danger: { DEFAULT: v('danger'), bg: v('danger-bg'), dark: v('danger-dark') },
      },
      fontFamily: { sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'] },
      borderRadius: { xl: '12px' },
      boxShadow: {
        soft: '0 1px 2px rgb(var(--shadow) / 0.05), 0 4px 16px rgb(var(--shadow) / 0.05)',
        lift: '0 2px 4px rgb(var(--shadow) / 0.06), 0 12px 32px rgb(var(--shadow) / 0.10)',
      },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(12px)' }, to: { opacity: '1', transform: 'none' } },
        'fade-in': { from: { opacity: '0' }, to: { opacity: '1' } },
        'scale-in': { from: { opacity: '0', transform: 'translateY(8px) scale(0.97)' }, to: { opacity: '1', transform: 'translateY(0) scale(1)' } },
        'slide-up': { from: { transform: 'translateY(100%)' }, to: { transform: 'translateY(0)' } },
        'slide-down': { from: { opacity: '0', transform: 'translateY(-12px)' }, to: { opacity: '1', transform: 'none' } },
        float: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        pop: { '0%': { transform: 'scale(0.6)', opacity: '0' }, '60%': { transform: 'scale(1.08)', opacity: '1' }, '100%': { transform: 'scale(1)' } },
        'pulse-ring': { '0%': { boxShadow: '0 0 0 0 rgb(var(--fjord) / 0.45)' }, '100%': { boxShadow: '0 0 0 10px rgb(var(--fjord) / 0)' } },
        shimmer: { from: { backgroundPosition: '-200% 0' }, to: { backgroundPosition: '200% 0' } },
        'spin-once': { from: { transform: 'rotate(-90deg) scale(0.6)', opacity: '0' }, to: { transform: 'rotate(0) scale(1)', opacity: '1' } },
      },
      animation: {
        'fade-up': 'fade-up .5s cubic-bezier(.2,.7,.2,1) both',
        'fade-in': 'fade-in .3s ease-out both',
        'scale-in': 'scale-in .25s cubic-bezier(.2,.7,.2,1) both',
        'slide-up': 'slide-up .3s cubic-bezier(.2,.7,.2,1) both',
        'slide-down': 'slide-down .3s cubic-bezier(.2,.7,.2,1) both',
        float: 'float 6s ease-in-out infinite',
        pop: 'pop .5s cubic-bezier(.2,.7,.2,1) both',
        'pulse-ring': 'pulse-ring 1.6s ease-out infinite',
        shimmer: 'shimmer 2.2s linear infinite',
        'spin-once': 'spin-once .4s cubic-bezier(.2,.7,.2,1) both',
      },
    },
  },
  plugins: [],
}
