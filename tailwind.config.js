/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F1F0EB",   // papel cálido, base de la web
        ink: "#16150F",     // negro tinta con calidez
        pigment: "#1E3FB0", // azul ultramar (acento de pigmento)
        stone: "#8B8676",   // gris piedra para textos secundarios
        line: "#DAD6CB",    // hairline / divisores
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-space-mono)", "ui-monospace", "monospace"],
      },
      maxWidth: {
        content: "1180px",
      },
    },
  },
  plugins: [],
};
