/** @type {import('tailwindcss').Config} */  
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'dark-city': {
          bg: '#0a0e1a',
          surface: '#141824',
          border: '#1e2332',
          accent: '#00d4ff',
          accentDark: '#0099cc',
          text: '#e8eaf0',
          textSecondary: '#9ca3af',
        },
      },
      backgroundImage: {
        'city-gradient': 'linear-gradient(135deg, #0a0e1a 0%, #1a1f33 100%)',
        'accent-gradient': 'linear-gradient(135deg, #00d4ff 0%, #0099cc 100%)',
      },
      boxShadow: {
        'neon': '0 0 20px rgba(0, 212, 255, 0.3)',
        'neon-strong': '0 0 30px rgba(0, 212, 255, 0.5)',
      },
    },
  },
  plugins: [],
}
