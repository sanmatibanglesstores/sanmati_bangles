/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          DEFAULT: '#5A0F1E',
          900: '#3D0813',
          800: '#5A0F1E',
          700: '#7B1E2E',
          600: '#94283B',
          100: '#F9ECEF',
          50: '#FDF6F7',
        },
        cream: {
          DEFAULT: '#FAF5EF',
          100: '#F3E9DD',
          200: '#EADAC8',
        },
        gold: {
          DEFAULT: '#C9A24A',
          light: '#E3C67A',
          dark: '#A47F2D',
          50: '#FBF6E8',
        },
        ink: {
          DEFAULT: '#2B1A1A',
          muted: '#6B5252',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(90, 15, 30, 0.08)',
        card: '0 4px 20px rgba(43, 26, 26, 0.06)',
        gold: '0 6px 24px rgba(201, 162, 74, 0.25)',
      },
    },
  },
  plugins: [],
};
