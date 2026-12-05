import clsx from "clsx";
import type { LinkProps } from "./types";

/**
 * Link de navegação.
 *
 * Rebranding: o sublinhado animado e a camada de fundo em `div` separada
 * viraram um realce em pílula no próprio `<a>`. Uma camada a menos no DOM, e
 * o alvo de clique passa a ser a pílula inteira (44px), não só a altura do
 * texto. A seção em cena ganha um ponto na cor da marca além da cor do texto
 * — o estado não depende só de cor (WCAG 1.4.1).
 */
export const Link: React.FC<LinkProps> = ({
  variant = "primary",
  active = false,
  children,
  href,
  onClick,
}) => {
  return (
    <a
      href={href}
      onClick={onClick}
      aria-current={active ? "true" : undefined}
      className={clsx(
        "inline-flex min-h-[44px] items-center gap-2 rounded-full px-3 font-sans text-body-sm font-medium",
        "transition-colors duration-200 ease-out",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-focus",
        {
          "text-ink-secondary hover:bg-ink/5 hover:text-ink":
            variant === "primary" && !active,
          "bg-ink/5 text-ink": variant === "primary" && active,
          "-mx-3 text-white/80 hover:text-white focus-visible:ring-offset-2 focus-visible:ring-offset-footer":
            variant === "secondary",
        }
      )}
    >
      {active && (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-primary-500"
        />
      )}
      {children}
    </a>
  );
};
