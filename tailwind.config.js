/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          // Vibrant orange accent used for primary buttons / active states
          DEFAULT: '#ff5e00',
          soft: '#ff7a33',
          deep: '#e04f00',
        },
        // Dark text palette for readability on the light pastel background
        ink: {
          DEFAULT: '#241b3a', // headings & body copy
          soft: '#4a3d63', // secondary copy
          faint: '#6b5f80', // hints, counts, placeholders
        },
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      backdropBlur: {
        xs: '2px',
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(76, 29, 149, 0.18)',
        'glass-lg': '0 20px 60px -15px rgba(76, 29, 149, 0.35)',
        glow: '0 10px 40px -10px rgba(255, 94, 0, 0.55)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.5s ease-out both',
      },
    },
  },
  plugins: [],
}
