/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#145C55",
        "primary-dark": "#104A45",
        accent: "#C7F36B",
        canvas: "#F5F7F4",
        ink: "#172A27",
        muted: "#687873",
        border: "#DCE5E0",
        danger: "#B42318",
      },
    },
  },
  plugins: []
};
