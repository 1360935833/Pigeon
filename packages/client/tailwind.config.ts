/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{vue,js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        vintage: {
          cream: '#F5E6D3',
          paper: '#F0E0C8',
          brown: '#8B6914',
          dark: '#2C1810',
          gold: '#C9A84C',
          seal: '#8B0000',
          navy: '#1a0a2e',
          sky: '#1a1a4e',
        }
      },
      fontFamily: {
        handwriting: ['"Ma Shan Zheng"', '"ZCOOL XiaoWei"', 'cursive'],
        serif: ['"Noto Serif SC"', 'serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'glow': 'glow 2s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 4s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glow: {
          '0%, 100%': { opacity: '0.5' },
          '50%': { opacity: '1' },
        },
        pulseSoft: {
          '0%, 100%': { opacity: '0.3' },
          '50%': { opacity: '0.6' },
        }
      }
    },
  },
  plugins: [],
}