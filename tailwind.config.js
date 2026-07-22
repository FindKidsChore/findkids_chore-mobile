/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all of your component files.
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Brand Colors for FindKids Chore (Sync with Web if applicable)
        primary: {
          DEFAULT: '#FF5733',
          light: '#FF7A59',
          dark: '#E04E2D',
        },
        secondary: {
          DEFAULT: '#F9A826',
          light: '#FBC02D',
          dark: '#F57F17',
        },
        background: '#F0F4F8',
        card: '#FFFFFF',
        text: '#333333',
        muted: '#9CA3AF',
        success: '#4ADE80',
        danger: '#F87171',
      },
      fontFamily: {
        fredoka: ['Fredoka_400Regular', 'sans-serif'],
        fredokaBold: ['Fredoka_600SemiBold', 'sans-serif'],
      },
      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      }
    },
  },
  plugins: [],
}
