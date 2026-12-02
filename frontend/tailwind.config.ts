import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#16324f',
          foreground: '#ffffff',
          50: '#edf3fa',
          100: '#dce8f5',
          500: '#4273b1',
          600: '#315fa8',
          700: '#294e88',
          800: '#203f65',
          900: '#16324f',
          950: '#10273e',
        },
      },
      borderRadius: {
        lg: '0.5rem',
        xl: '0.5rem',
      },
      boxShadow: {
        card: '0 1px 2px rgb(22 50 79 / 0.035)',
      },
    },
  },
  plugins: [],
} satisfies Config;
