/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#070710',
          900: '#0b0b16',
          850: '#10101f',
          800: '#161628',
          700: '#1f1f36',
          600: '#2a2a47',
          500: '#3a3a5e',
        },
        accent: {
          purple: '#9945FF',
          green: '#14F195',
          cyan: '#00D4FF',
        },
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(153, 69, 255, 0.4)',
      },
    },
  },
  plugins: [],
};
