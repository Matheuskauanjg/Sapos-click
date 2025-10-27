/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'lime-green': '#A8E6CF',
        'leaf-green': '#56B870',
        'turquoise-blue': '#69D2E7',
        'earth-brown': '#8B5E3C',
        'contrast-white': '#FFFFFF',
        'contrast-yellow': '#FFFF00',
      },
      fontFamily: {
        baloo: ['Baloo Bhai 2', 'cursive'],
      },
    },
  },
  plugins: [],
}