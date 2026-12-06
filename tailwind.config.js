/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F7F7F7',
        sidebar: '#FAFAFA',
        surface: '#FFFFFF',
        ink: {
          DEFAULT: '#1F1F1F',
          secondary: '#7A7A7A',
          muted: '#A3A3A3'
        },
        coral: {
          DEFAULT: '#D95358',
          soft: '#EA7F81',
          tint: '#FDF1F1'
        },
        line: '#EFEFEF'
      },
      boxShadow: {
        card: '0 2px 12px rgba(0, 0, 0, 0.04)',
        drawer: '-8px 0 32px rgba(0, 0, 0, 0.08)',
        float: '0 8px 24px rgba(0, 0, 0, 0.08)'
      },
      borderRadius: {
        card: '14px',
        panel: '16px'
      }
    }
  },
  plugins: []
};
