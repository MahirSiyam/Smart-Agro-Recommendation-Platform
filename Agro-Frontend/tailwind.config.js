/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        agro: {
          950: '#0b1210',
          900: '#102018',
          800: '#163026',
          700: '#1f4a3a',
          600: '#2a6b52',
          500: '#3d8f6c',
          400: '#5cb88e',
          300: '#8fd4b4',
          200: '#c6ead6',
          100: '#e8f7ee',
        },
      },
      fontFamily: {
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
