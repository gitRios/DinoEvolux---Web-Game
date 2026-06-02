/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        pixel: ['"Press Start 2P"', 'monospace'],
      },
      colors: {
        era: {
          triassic: '#c97b3a',
          jurassic: '#3e8e5a',
          cretaceous: '#7a3e8e',
        },
      },
    },
  },
  plugins: [],
};
