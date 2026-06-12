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
        bg: 'var(--color-bg)',
        text: 'var(--color-text)',
        textDark: 'var(--color-text)', // for backwards compatibility in existing code
        primary: 'var(--color-primary)',
        secondary: 'var(--color-secondary)',
        error: 'var(--color-error)',
        success: 'var(--color-success)',
        warning: 'var(--color-warning)',
        link: 'var(--color-link)',
        focus: 'var(--color-focus)',
      },
      fontFamily: {
        'atkinson': ['Atkinson Hyperlegible', 'Lexend', 'Arial', 'sans-serif'],
        'dyslexic': ['OpenDyslexic', 'Atkinson Hyperlegible', 'monospace'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'medium': '0 8px 30px -4px rgba(0, 0, 0, 0.1)',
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