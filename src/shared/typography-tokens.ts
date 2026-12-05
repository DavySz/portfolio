// Typography System - Design Tokens
//
// Títulos em Space Grotesk (`font-display`), texto em Inter (`font-sans`, o
// padrão do body). O tamanho fica no `className` de quem usa: as variantes
// definem família, peso e ritmo, não a escala.

// Typography Component Classes
export const typographyClasses = {
  // Hero Section
  heroTitle: "font-display font-semibold",
  heroSubtitle: "font-normal leading-relaxed",

  // Section Headers
  sectionTitle: "font-display font-semibold",
  sectionDescription: "font-normal leading-relaxed",

  // Content
  cardTitle: "font-display font-semibold leading-snug",
  cardDescription: "font-normal leading-relaxed",
  bodyText: "font-normal leading-relaxed",

  // Rótulo curto em monoespaçado: numeração de seção, metadados, stack.
  label: "font-mono font-medium uppercase tracking-[0.12em]",
} as const;

export type TypographyClass = keyof typeof typographyClasses;
