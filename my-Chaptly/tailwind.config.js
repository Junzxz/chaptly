/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      fontFamily: {
        baloo: ['Baloo2-Regular'],
        'baloo-bold': ['Baloo2-Bold'],
      },
      colors: {
        navy: '#0b1c36',
        beige: '#FFE4C4'
      },
    },
  },
  plugins: [],
};