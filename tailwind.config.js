/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        baa: {
          cream:      '#F6EFE2',
          terracotta: '#A85A32',
          night:      '#24130B',
          warm:       '#FFF9F0',
          salmon:     '#F0DDC8',
          charcoal:   '#2D1B12',
          muted:      '#766459',
          success:    '#4E7A5C',
          warning:    '#C28A3E',
          brown:      '#582818',
          caramel:    '#DC9051',
          thread:     '#F5DEB7',
        }
      },
      fontFamily: {
        sans:   ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif:  ['"Cormorant Garamond"', 'Georgia', 'serif'],
        mono:   ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
        '5xl': '2.5rem',
        '6xl': '3rem',
      },
      animation: {
        'pulse-dot':  'pulse 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'blink':      'blink 1s step-end infinite',
      },
      keyframes: {
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0' },
        },
      },
      backdropBlur: {
        xl: '24px',
      },
    },
  },
  plugins: [],
}

