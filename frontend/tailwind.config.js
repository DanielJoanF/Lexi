// tailwind.config.js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'bg-light': '#FAF6EF',
        'text-dark': '#1A1A1A',
        'primary-blue': '#2B5797',
        'secondary-gray': '#5C5C5C',
        'error-red': '#C0392B',
        'success-green': '#1E7A46',
        'warning-gold': '#B8860B',
        'link-blue': '#1A4F8B',
        'focus-orange': '#FF6F00',
      },
      fontFamily: {
        'atkinson': ['Atkinson Hyperlegible', 'Lexend', 'Arial', 'sans-serif'],
        'dyslexic': ['OpenDyslexic', 'Atkinson Hyperlegible', 'monospace'],
      },
      fontSize: {
        'base': '18px',
        'lg': '20px',
        'xl': '24px',
        '2xl': '28px',
        '3xl': '32px',
        '4xl': '40px',
      },
      lineHeight: {
        'relaxed': '1.6',
        'loose': '1.8',
      },
      letterSpacing: {
        'wide': '0.08em',
        'wider': '0.12em',
      },
      spacing: {
        'xs': '8px',
        'sm': '16px',
        'md': '24px',
        'lg': '32px',
        'xl': '48px',
      },
      maxWidth: {
        'prose': '75ch',
        'container': '1100px',
      },
      borderRadius: {
        'sm': '4px',
        'md': '6px',
        'lg': '8px',
        'xl': '12px',
      },
      minWidth: {
        'touch': '44px',
      },
      minHeight: {
        'touch': '44px',
      },
    },
  },
  plugins: [],
}