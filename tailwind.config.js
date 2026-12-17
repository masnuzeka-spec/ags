/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Source Serif 4"', 'Georgia', 'serif'],
      },
      colors: {
        paper: '#F8F7F4',
        ink: '#18181B',
        emeraldBrand: {
          50: '#ECFDF5',
          100: '#D1FAE5',
          600: '#0F5132',
          700: '#0B3D26',
          500: '#146C43',
        },
      },
    },
  },
  plugins: [],
}
