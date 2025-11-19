/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          background: '#0f172a',  // Very dark navy
          surface: '#1e293b',     // Elevated dark background
          card: '#334155',        // For cards/panels
          text: '#f1f5f9',        // Light text
          accent: '#7dd3fc',      // Sky blue accents
          subtle: '#94a3b8'       // Subtle gray-blue text
        },
      },
      animation: {
        fade: 'fadeIn 0.3s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: 0 },
          '100%': { opacity: 1 },
        },
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
};
