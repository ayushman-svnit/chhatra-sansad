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
        // Exact colors from LandingPage.jpeg
        deepBlack: '#0F0B08',
        darkBrown: '#16120F',
        darkSlate: '#1E2025',
        darkBronze: '#413A30',
        mutedBrown: '#695840',
        gold: '#C79330',
        goldHover: '#E0A83A',
        warmGray: '#867B73',
        softGray: '#B8B8B2',
        
        // Aliases for easier use
        primary: '#C79330',
        secondary: '#16120F',
        accent: '#C79330',
        dark: '#0F0B08',
        light: '#F6EFE5',
        cream: '#F3ECE2',
      },
      fontFamily: {
        hindi: ['var(--font-hindi)', 'sans-serif'],
        cinzel: ['var(--font-cinzel)', 'serif'],
        raleway: ['var(--font-raleway)', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
