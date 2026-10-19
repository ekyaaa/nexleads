import type { Config } from 'tailwindcss'

export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#009BAD',
          'primary-hover': '#007B8A',
          'primary-active': '#00636F',
          'primary-soft': '#E0F4F6',
          secondary: '#A4D977',
          'secondary-soft': '#EBF8E3',
          mint: '#79CDA6',
        },
        dark: {
          frame: '#0A0B0E',
          surface: '#14171E',
          card: '#1C1F26',
          cardHover: '#232732',
          border: 'rgba(255, 255, 255, 0.08)',
        },
        content: {
          primary: '#121417',
          secondary: '#5E6470',
          muted: '#8F95A3',
        },
      },
      borderRadius: {
        '2.5xl': '20px',
        '3xl': '24px',
        '4xl': '32px',
        canvas: '32px',
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        canvas: '0 25px 60px -15px rgba(0, 0, 0, 0.35)',
        card: '0 2px 10px rgba(0, 0, 0, 0.04)',
        glow: '0 0 20px rgba(0, 155, 173, 0.35)',
      },
    },
  },
  plugins: [],
} satisfies Config
