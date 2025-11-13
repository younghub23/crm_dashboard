/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#e8f1f8',
          100: '#c4dced',
          200: '#9cc6e1',
          300: '#74b0d5',
          400: '#57a0cc',
          500: '#2C5F9F', // Main primary blue
          600: '#275497',
          700: '#21488d',
          800: '#1b3c83',
          900: '#102972',
        },
        silver: {
          50: '#fafafa',
          100: '#f4f4f5',
          200: '#e8e8e8',
          300: '#d4d4d8',
          400: '#c0c0c0',
          500: '#a1a1aa',
          600: '#71717a',
          700: '#52525b',
          800: '#3f3f46',
          900: '#27272a',
        }
      },
    },
  },
  plugins: [],
}
