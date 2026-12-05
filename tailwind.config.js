/** @type {import('tailwindcss').Config} */
export default {
  // O tema é carimbado como classe no <html> pelo script anti-flash
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      /* Rebranding: Poppins (geométrica e arredondada, cara de app) dá lugar
         a um par mais técnico. Space Grotesk nos títulos dá personalidade de
         engenharia sem cair no monoespaçado; Inter no corpo é a fonte mais
         legível em tela pequena. O monoespaçado é o do sistema: aparece só em
         rótulos curtos, e uma terceira família baixada não pagaria o peso. */
      fontFamily: {
        /* O "… Fallback" é o Arial com a métrica da fonte real (ver o
           @font-face em src/index.css): segura o layout até ela chegar. */
        sans: [
          "Inter",
          "Inter Fallback",
          "ui-sans-serif",
          "system-ui",
          "sans-serif",
        ],
        display: [
          "Space Grotesk",
          "Space Grotesk Fallback",
          "Inter",
          "ui-sans-serif",
          "sans-serif",
        ],
        mono: [
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Consolas",
          "monospace",
        ],
      },
      fontSize: {
        
        /* Space Grotesk é larga: nos tamanhos de display o tracking fecha mais
           do que fechava na Poppins, senão o título se espalha. */
        "display-3xl": [
          "5.5rem",
          { lineHeight: "0.98", letterSpacing: "-0.045em" },
        ],
        "display-2xl": [
          "4.5rem",
          { lineHeight: "1", letterSpacing: "-0.04em" },
        ],
        "display-xl": [
          "3.75rem",
          { lineHeight: "1.04", letterSpacing: "-0.035em" },
        ],
        "display-lg": ["3rem", { lineHeight: "1.08", letterSpacing: "-0.03em" }],
        "display-md": [
          "2.25rem",
          { lineHeight: "1.12", letterSpacing: "-0.025em" },
        ],
        "display-sm": [
          "1.875rem",
          { lineHeight: "1.2", letterSpacing: "-0.02em" },
        ],

        "heading-xl": ["1.5rem", { lineHeight: "1.3", letterSpacing: "-0.015em" }],
        "heading-lg": ["1.25rem", { lineHeight: "1.35", letterSpacing: "-0.01em" }],
        "heading-md": ["1.125rem", { lineHeight: "1.4", letterSpacing: "0" }],
        "heading-sm": ["1rem", { lineHeight: "1.5", letterSpacing: "0" }],

        
        "body-xl": ["1.25rem", { lineHeight: "1.6", letterSpacing: "0" }],
        "body-lg": ["1.125rem", { lineHeight: "1.6", letterSpacing: "0" }],
        "body-md": ["1rem", { lineHeight: "1.6", letterSpacing: "0" }],
        "body-sm": ["0.875rem", { lineHeight: "1.6", letterSpacing: "0" }],
        "body-xs": ["0.75rem", { lineHeight: "1.5", letterSpacing: "0" }],
      },
      maxWidth: {
        /* Largura da descrição centralizada das seções. Estava repetida como
           style inline em quatro lugares. */
        section: "764px",
        /* Largura do conteúdo da home: as seções alinham à esquerda dentro
           dela, em vez de cada uma centralizar um bloco de largura própria. */
        content: "1200px",
      },
      letterSpacing: {
        tighter: "-0.02em",
        tight: "-0.01em",
        normal: "0",
        wide: "0.01em",
        wider: "0.02em",
        widest: "0.1em",
      },
      colors: {
        /* Tokens semânticos: o componente nomeia o papel, não a cor. Os
           valores vivem em src/index.css e trocam com o tema. */
        page: "rgb(var(--page) / <alpha-value>)",
        surface: {
          DEFAULT: "rgb(var(--surface) / <alpha-value>)",
          raised: "rgb(var(--surface-raised) / <alpha-value>)",
        },
        line: "rgb(var(--line) / <alpha-value>)",
        ink: {
          DEFAULT: "rgb(var(--ink) / <alpha-value>)",
          secondary: "rgb(var(--ink-secondary) / <alpha-value>)",
          muted: "rgb(var(--ink-muted) / <alpha-value>)",
        },
        accent: {
          DEFAULT: "rgb(var(--accent) / <alpha-value>)",
          strong: "rgb(var(--accent-strong) / <alpha-value>)",
        },
        focus: "rgb(var(--focus) / <alpha-value>)",
        /* Segundo acento, usado com parcimônia: o "positivo" de um produto
           financeiro. Marca estado (disponível, atual), nunca decoração. */
        signal: "rgb(var(--signal) / <alpha-value>)",
        footer: {
          DEFAULT: "rgb(var(--footer) / <alpha-value>)",
          muted: "rgb(var(--footer-muted) / <alpha-value>)",
        },

        primary: {
          50: "#F3F0FF",
          100: "#E9E3FF",
          200: "#D4C7FF",
          300: "#B197E8",
          400: "#9573D7",
          500: "#7947DF",
          600: "#6B3ACC",
          700: "#5A2DB8",
          800: "#4A2496",
          900: "#311961",
        },
        semantic: {
          success: "#10B981",
          warning: "#F59E0B",
          error: "#EF4444",
          info: "#3B82F6",
        },
      },
      boxShadow: {
        primary:
          "0 1px 2px rgba(15, 13, 26, 0.08), 0 8px 24px -8px rgba(121, 71, 223, 0.45)",
        "primary-hover":
          "0 1px 2px rgba(15, 13, 26, 0.08), 0 14px 32px -10px rgba(121, 71, 223, 0.6)",
        card: "0 1px 2px rgba(15, 13, 26, 0.04), 0 4px 16px -4px rgba(15, 13, 26, 0.06)",
        "card-hover":
          "0 1px 2px rgba(15, 13, 26, 0.06), 0 18px 40px -12px rgba(15, 13, 26, 0.16)",
      },
    },
  },
  plugins: [],
};
