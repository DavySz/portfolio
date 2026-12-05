import type { ButtonVariant } from "./types";

/**
 * Estilo compartilhado entre `Button` e `ExternalLink`.
 *
 * Um link que sai do site precisa ser `<a>`, não `<button>` — mas precisa
 * parecer exatamente o botão de sempre. Com as classes num lugar só, os dois
 * não têm como divergir com o tempo.
 *
 * Rebranding: sai o gradiente roxo→quase-preto e o `scale-105` no hover, que
 * davam ao botão cara de app de consumo. Entra cor chapada da marca, um
 * deslocamento de 2px e a sombra crescendo — o retorno continua visível, mas
 * sem o pulo. Altura mínima de 44px em todas as variantes com rótulo.
 */

export const BASE_CLASSES = [
  "inline-flex gap-2 rounded-full items-center justify-center relative overflow-hidden group",
  "transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out",
  "hover:-translate-y-0.5 active:translate-y-0",
  // focus-visible, não focus: com `focus` o anel aparecia também no clique
  // de mouse. Link, ArticleCard, ProjectCard e SkillCard já usavam assim.
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
].join(" ");

export const surfaceClasses = (variant: ButtonVariant): string => {
  const variants: Record<ButtonVariant, string> = {
    // branco sobre primary-500 = 5,56:1; sobre primary-600 (hover) = 6,77:1
    primary: "bg-primary-500 hover:bg-primary-600 shadow-primary hover:shadow-primary-hover",
    secondary:
      "bg-surface-raised border border-line hover:border-accent/60 hover:bg-surface",
    tertiary: "bg-transparent hover:bg-ink/5",
    // Superfície escura (fundo do experience): primary-200 a 85% sobre o
    // ponto mais claro do shader (#653bbe) fica acima dos 3:1 exigidos para
    // borda de componente (WCAG 1.4.11).
    onDark:
      "bg-white/5 border border-primary-200/85 backdrop-blur-sm hover:bg-white/10 hover:border-white",
  };

  return variants[variant];
};

export const labelClasses = (variant: ButtonVariant): string => {
  const variants: Record<ButtonVariant, string> = {
    primary: "text-white",
    tertiary: "text-ink-secondary group-hover:text-ink",
    secondary: "text-ink",
    // primary-100 = 5.79:1 sobre o ponto mais claro do shader (AA).
    onDark: "text-primary-100 group-hover:text-white",
  };

  return variants[variant];
};

export const shapeClasses = (
  variant: ButtonVariant,
  hasLabel: boolean
): string => {
  if (!hasLabel && variant !== "tertiary") return "h-11 w-11 shrink-0";
  if (variant === "tertiary") return "min-h-[44px] -ml-3 py-2 px-3";
  return "min-h-[44px] py-2.5 px-6";
};

export const iconColor = (variant: ButtonVariant): string => {
  if (variant === "onDark") return "#E9E3FF"; // primary-100
  if (variant === "primary") return "#FFFFFF";
  return "currentColor";
};

export const LABEL_CLASSES =
  "font-sans font-semibold text-body-md transition-colors duration-200";
