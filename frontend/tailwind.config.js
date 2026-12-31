// Tailwind читає цей файл сам. Він має бути саме .js: інший Create React App не бачить.

// Відступи й розміри: число ділиться на 4, h-61 = 61 / 4 = 15.25rem.
// Типово Tailwind має не всі числа, тому додаємо кожне від 1 до 96.
const spacing = {};
for (let i = 1; i <= 96; i++) spacing[i] = `${i / 4}rem`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Де шукати класи, які використано на сайті
  content: ["./public/index.html", "./src/**/*.{ts,tsx}"],
  // На телефоні немає мишки, тому hover там не спрацьовує
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      spacing,
      colors: {
        brown: "#593a24",
        sand: "#eec390",
        beige: "#f2e3d2",
        berry: "#cf2f63",

        // Кола під фото тварин
        sky: "#a9d3f5",
        peach: "#ffc3a1",
        pink: "#f7b6cf",
        leaf: "#bfe6cb",

        // Назви зі старого дизайну. Приберемо, коли перенесемо решту сторінок.
        ink: "#593a24",
        muted: "#593a24",
        leash: "#593a24",
        tag: "#eec390",
        mist: "#f2e3d2",
        line: "#eec390",
      },
      // Рамка без власного кольору бере колір тексту
      borderColor: { DEFAULT: "currentColor" },
      fontFamily: {
        sans: ['"Nunito Variable"', "sans-serif"],
        display: ['"Nunito Variable"', "sans-serif"],
      },
    },
  },
};
