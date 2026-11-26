/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Deep obsidian cosmic background
        obsidian: {
          950: '#040711', // Deepest canvas
          900: '#070C1B', // Main dark surface
          850: '#0B1226', // Card surface
          800: '#111B38', // Elevated cards & borders
          750: '#18254B', // Subtle highlights
          700: '#223261', // High-contrast borders
        },
        // Aurora glow accents (used selectively for high visual impact)
        aurora: {
          cyan: '#06B6D4',
          cyanLight: '#22D3EE',
          violet: '#8B5CF6',
          violetLight: '#A78BFA',
          indigo: '#4F46E5',
          indigoLight: '#818CF8',
          fuchsia: '#C026D3',
          fuchsiaLight: '#E879F9',
        },
        brand: {
          50:  '#eff6ff',
          100: '#dbeafe',
          200: '#bfdbfe',
          300: '#93c5fd',
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
          800: '#1e40af',
          900: '#1e3a8a',
          950: '#172554',
        },
        // Semantic polarity colors
        polarity: {
          pos: '#10B981',
          posGlow: 'rgba(16, 185, 129, 0.25)',
          neg: '#F43F5E',
          negGlow: 'rgba(244, 63, 94, 0.25)',
          neu: '#F59E0B',
          neuGlow: 'rgba(245, 158, 11, 0.25)',
          sarcasm: '#8B5CF6',
          sarcasmGlow: 'rgba(139, 92, 246, 0.25)',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        mono: [
          'JetBrains Mono',
          'ui-monospace',
          'SFMono-Regular',
          'Menlo',
          'Monaco',
          'Consolas',
          'monospace',
        ],
      },
      animation: {
        'fade-in': 'fadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-up': 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
        'pulse-slow': 'pulseSlow 3s ease-in-out infinite',
        'float-slow': 'floatSlow 6s ease-in-out infinite',
        'float-reverse': 'floatReverse 7s ease-in-out infinite',
        'aurora-glow': 'auroraGlow 8s ease-in-out infinite alternate',
        'ticker': 'ticker 35s linear infinite',
      },
      keyframes: {
        fadeIn: {
          from: { opacity: 0 },
          to: { opacity: 1 },
        },
        slideUp: {
          from: { opacity: 0, transform: 'translateY(12px)' },
          to: { opacity: 1, transform: 'translateY(0)' },
        },
        pulseSlow: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.4 },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-8px) rotate(1deg)' },
        },
        floatReverse: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(8px) rotate(-1deg)' },
        },
        auroraGlow: {
          '0%': { transform: 'scale(1) rotate(0deg)', opacity: 0.5 },
          '50%': { transform: 'scale(1.15) rotate(15deg)', opacity: 0.75 },
          '100%': { transform: 'scale(1) rotate(0deg)', opacity: 0.5 },
        },
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      boxShadow: {
        'glow-brand': '0 0 30px -5px rgba(59, 130, 246, 0.35)',
        'glow-cyan': '0 0 30px -5px rgba(6, 182, 212, 0.35)',
        'glow-violet': '0 0 30px -5px rgba(139, 92, 246, 0.35)',
        'glow-emerald': '0 0 25px -5px rgba(16, 185, 129, 0.35)',
        'glow-rose': '0 0 25px -5px rgba(244, 63, 94, 0.35)',
        'glass-card': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
    },
  },
  plugins: [],
}
