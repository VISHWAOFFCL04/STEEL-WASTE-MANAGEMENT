/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        industry: {
          bg: '#0b0f19',       // Dark Navy
          card: '#151c2c',     // Steel Gray/Navy
          primary: '#3b82f6',  // Steel Blue Primary
          secondary: '#60a5fa',// Light Steel Blue
          success: '#10b981',  // Recycle Emerald Green
          warning: '#f59e0b',  // Reuse Amber Orange
          danger: '#ef4444',   // Hazardous Red
          text: '#f8fafc',      // Slate White
          muted: '#94a3b8',     // Muted Gray
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'glow-blue': '0 0 15px rgba(59, 130, 246, 0.4)',
        'glow-green': '0 0 15px rgba(16, 185, 129, 0.4)',
        'glow-orange': '0 0 15px rgba(245, 158, 11, 0.4)',
        'glow-red': '0 0 15px rgba(239, 68, 68, 0.4)',
      }
    },
  },
  plugins: [],
}
