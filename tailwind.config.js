/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'hsl(220 20% 98%)',
        accent: 'hsl(180 70% 45%)',
        primary: 'hsl(220 80% 40%)',
        surface: 'hsl(220 20% 100%)',
        'text-primary': 'hsl(220 20% 15%)',
        'text-secondary': 'hsl(220 20% 39%)',
      },
      borderRadius: {
        'lg': '12px',
        'md': '8px',
        'sm': '4px',
      },
      boxShadow: {
        'card': '0 4px 16px hsla(220 20% 0% / 0.08), 0 2px 8px hsla(220 20% 0% / 0.04)',
      },
      spacing: {
        'sm': '8px',
        'md': '16px',
        'lg': '24px',
      },
      fontSize: {
        'display': ['3rem', { lineHeight: '1.2', fontWeight: '700' }],
        'heading': ['1.5rem', { lineHeight: '1.3', fontWeight: '600' }],
        'body': ['1rem', { lineHeight: '1.75' }],
      },
      transitionTimingFunction: {
        'custom': 'cubic-bezier(0.2, 0.8, 0.4, 1)',
      },
      transitionDuration: {
        'fast': '200ms',
        'base': '300ms',
      },
    },
  },
  plugins: [],
}