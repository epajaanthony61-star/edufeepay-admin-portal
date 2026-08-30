/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        mtn: '#FFCC00',
        airtel: '#FF0000',
        uganda: {
          black: '#000000',
          yellow: '#FCDC04',
          red: '#D90000'
        }
      }
    },
  },
  plugins: [],
}
