/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        civica: {
          blue: {
            50: '#eff6ff',
            100: '#dbeafe',
            200: '#bfdbfe',
            500: '#3b82f6',
            600: '#2563eb',
            700: '#1d4ed8',
            800: '#1e40af',
            900: '#1e3a8a',
            950: '#0f172a',
          },
          green: {
            DEFAULT: '#16a34a',
            dark: '#15803d',
            light: '#dcfce7',
          },
          red: {
            DEFAULT: '#dc2626',
            dark: '#b91c1c',
            light: '#fee2e2',
          },
          amber: {
            DEFAULT: '#f59e0b',
            dark: '#d97706',
            light: '#fef3c7',
          }
        }
      }
    },
  },
  plugins: [],
}

