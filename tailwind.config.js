/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'ink-black': '#17191c',
        'paper-white': '#ffffff',
        'mist-gray': '#f2f2f3',
        'fog-white': '#fafafb',
        'slate-gray': '#777b86',
        'ash-gray': '#979799',
        'smoke-gray': '#a3a6af',
        'blush-peach': '#fbe1d1',
        'sienna-brown': '#5d2a1a',
      },
      fontFamily: {
        serif: ['"Source Serif 4"', 'ui-serif', 'Georgia', 'serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'card': '24px',
        'card-sm': '16px',
        'pill': '9999px',
      },
      boxShadow: {
        'artifact': '0 0 0 1px rgba(4,23,43,0.05), 0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
        'subtle': '0 0 0 1px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0,0,0,0.02)',
        'overlay': '0 0 0 1px rgba(0,0,0,0.05), 0 8px 40px rgba(0,0,0,0.1)',
      }
    },
  },
  plugins: [],
}
