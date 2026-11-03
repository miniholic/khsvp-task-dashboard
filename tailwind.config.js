/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'notion-blue': '#0075de',
        'paper-warmth': '#f6f5f4',
        'pure-white': '#ffffff',
        'ink-black': '#000000',
        'charcoal': '#111111',
        'stone': '#757575',
        'graphite': '#615d59',
        'slate': '#696969',
        'sky-tint': '#e6f3fe',
        'marigold': '#ffb110',
        'coral': '#f64932',
        'blush-peach': '#f6d5b8',
        'midnight': '#02093a',
      },
      fontFamily: {
        sans: ['"Pretendard Variable"', 'Pretendard', '-apple-system', 'BlinkMacSystemFont', 'system-ui', 'Roboto', 'sans-serif'],
      },
      borderRadius: {
        'card': '12px',
        'btn': '8px',
        'pill': '9999px',
      },
      boxShadow: {
        'card': '0 0 0 1px rgba(0, 0, 0, 0.08)',
        'nav': '0px 0.7px 1.46px 0px rgba(0,0,0,0.02), 0px 3px 9px 0px rgba(0,0,0,0.03)',
        'overlay': '0 0 0 1px rgba(0,0,0,0.08), 0 16px 48px rgba(0,0,0,0.12)',
      }
    },
  },
  plugins: [],
}
