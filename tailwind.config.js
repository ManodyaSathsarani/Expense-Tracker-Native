/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./App.{js,jsx,ts,tsx}', './src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        primary: '#6366F1',
        primaryDark: '#4F46E5',
        secondary: '#10B981',
        danger: '#EF4444',
        background: '#F8FAFC',
        card: '#FFFFFF',
        muted: '#94A3B8',
      },
    },
  },
  plugins: [],
};
