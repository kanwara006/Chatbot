/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        psu: {
          navy: '#0F172A',
          dark: '#1E293B',
          blue: '#1E3A8A',
          primary: '#0284C7',
          lightBlue: '#E0F2FE',
          cyan: '#0EA5E9',
          accent: '#38BDF8',
          bg: '#F8FAFC',
        }
      },
      fontFamily: {
        sans: ['Prompt', 'Sarabun', 'Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
