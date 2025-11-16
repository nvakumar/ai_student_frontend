/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: '#6366f1', // indigo-500
        secondary: '#a8b0fc', // indigo-300
        accent: '#fde68a', // yellow-200
        neutral: '#f8fafc', // slate-50
        dark: '#0f172a', // slate-900
      },
    },
  },
  plugins: [],
}
