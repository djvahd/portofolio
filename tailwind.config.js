const COLOURS = [
  'bg',
  'fg',
  'ground',
  'surface',
  'ink',
  'muted',
  'accent',
  'on-accent',
  'accent-deep',
  'support',
  'on-support',
  'line',
]

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: Object.fromEntries(COLOURS.map((c) => [c, `var(--${c})`])),
      fontFamily: {
        display: ['Anybody', 'Arial Black', 'sans-serif'],
        sans: ['Instrument Sans', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
