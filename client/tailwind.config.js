/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#0f1117',
          surface: '#1a1d2e',
          card: '#1e2235',
          border: '#2a2d3e',
          hover: '#252840',
        },
        accent: {
          primary: '#3b82f6',
          cyan: '#06b6d4',
          green: '#22c55e',
          orange: '#f97316',
          red: '#ef4444',
          yellow: '#eab308',
          blue: '#3b82f6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
