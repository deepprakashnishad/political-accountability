/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
    theme: {
    extend: {
      colors: {
        blue: {
          50: '#eff6ff',
          100: '#dbeafe',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        green: {
          100: '#dcfce7',
          500: '#22c55e',
          600: '#16a34a',
        },
        purple: {
          100: '#f3e8ff',
          600: '#9333ea',
        },
        yellow: {
          100: '#fef9c3',
          600: '#ca8a04',
        },
      },
      boxShadow: {
        'lg': '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
