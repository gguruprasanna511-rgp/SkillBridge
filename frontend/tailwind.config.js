/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: { 50: '#eff5ff', 100: '#dce8ff', 500: '#3268e8', 600: '#2457d6', 700: '#1e46b5' },
        purple: { 50: '#f4f0ff', 100: '#e9e0ff', 600: '#6741c8' },
        ink: '#182230',
      },
      boxShadow: {
        card: '0 2px 8px rgba(16, 24, 40, 0.06)',
        soft: '0 12px 32px rgba(16, 24, 40, 0.08)',
      },
      borderRadius: { xl: '12px' },
    },
  },
  plugins: [],
}
