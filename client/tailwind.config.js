/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#FAF6EF',
          soft: '#FCF9F4',
          deep: '#F2EBE0',
        },
        sand: {
          DEFAULT: '#EAE0D2',
          dark: '#DCCFBC',
        },
        terracotta: {
          DEFAULT: '#DC4D24',
          hover: '#C5411B',
          deep: '#B83B1A',
          soft: '#FCECE6',
        },
        chili: '#C41E24',
        espresso: {
          DEFAULT: '#261F18',
          soft: '#3A2F25',
        },
        cocoa: '#6E6257',
        herb: {
          DEFAULT: '#1E8E4E',
          soft: '#E8F5EE',
        },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        brand: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 18px rgba(38, 31, 24, 0.055)',
        'card-hover': '0 10px 28px rgba(38, 31, 24, 0.1)',
        nav: '0 -6px 24px rgba(38, 31, 24, 0.08)',
        pill: '0 6px 16px rgba(220, 77, 36, 0.28)',
      },
      borderRadius: {
        '2xl': '1.125rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
};
