/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cat: {
          50: '#fff7ed',  // light cream
          100: '#ffedd5', // cream
          200: '#fed7aa', // light orange
          300: '#fdba74', // orange
          400: '#fb923c', // medium orange
          500: '#f97316', // primary orange
          600: '#ea580c', // dark orange
          700: '#c2410c', // darker orange
          800: '#9a3412', // brown orange
          900: '#7c2d12', // dark brown
        },
        whiskers: {
          50: '#fefce8',  // light yellow
          100: '#fef3c7', // yellow cream
          200: '#fde68a', // light yellow
          300: '#fcd34d', // yellow
          400: '#fbbf24', // medium yellow
          500: '#f59e0b', // primary yellow
          600: '#d97706', // dark yellow
          700: '#b45309', // darker yellow
          800: '#92400e', // brown yellow
          900: '#78350f', // dark brown yellow
        },
        paws: {
          50: '#fdf2f8',  // light pink
          100: '#fce7f3', // pink
          200: '#fbcfe8', // medium pink
          300: '#f9a8d4', // darker pink
          400: '#f472b6', // bright pink
          500: '#ec4899', // primary pink
          600: '#db2777', // dark pink
          700: '#be185d', // darker pink
          800: '#9d174d', // very dark pink
          900: '#831843', // darkest pink
        }
      },
      fontFamily: {
        'cat': ['Comic Neue', 'Trebuchet MS', 'Lucida Grande', 'Lucida Sans Unicode', 'Lucida Sans', 'Tahoma', 'sans-serif'],
      },
      animation: {
        'wiggle': 'wiggle 1s ease-in-out infinite',
        'bounce-slow': 'bounce 2s infinite',
        'pulse-slow': 'pulse 3s infinite',
      },
      keyframes: {
        wiggle: {
          '0%, 100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        }
      },
      backgroundImage: {
        'cat-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23f97316' fill-opacity='0.05'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      }
    },
  },
  plugins: [],
}