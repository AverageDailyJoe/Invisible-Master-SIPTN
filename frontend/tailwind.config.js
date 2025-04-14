/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
    theme: {
      extend: {
        fontFamily: {
          sans: ['Calibri'], // Add Calibri as the default sans font
        },
      },
    },
    plugins: [],
  }