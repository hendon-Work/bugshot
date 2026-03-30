/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './App.{js,jsx,ts,tsx}',
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6C5CE7',
        'primary-light': '#A78BFA',
        'bg-dark': '#0F0F14',
        'bg-card': '#1A1A24',
        'bg-card-light': '#242433',
        'bg-input': '#2A2A3C',
        accent: '#4ECDC4',
        warning: '#FFD23F',
        error: '#FF3B5C',
      },
    },
  },
  plugins: [],
};
