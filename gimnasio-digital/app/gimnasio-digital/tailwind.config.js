/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primario: '#ff4d1c',
        oscuro: '#0f0f11',
        panel: '#1a1a1e',
      },
    },
  },
  plugins: [],
};
