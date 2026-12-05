import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { onMenuLinkClick } from "../../hooks/useRoute/use-route";
import type { WordmarkProps } from "./types";

/**
 * A marca do site: "davysz" com o ponto na cor da marca.
 *
 * O site não tinha marca nenhuma na barra do topo — o primeiro item era o
 * link "Início", e quem chegava por um artigo não via de quem era a página.
 * Texto e não SVG: a fonte já está carregada, escala com o zoom e o nome
 * acessível sai de graça. O monograma em quadrado é o mesmo violeta do
 * `theme-color` da barra do navegador, para a marca ser uma cor só.
 */
export const Wordmark: React.FC<WordmarkProps> = ({
  className,
  onNavigate,
}) => {
  const { t } = useTranslation("component");

  return (
    <a
      href="/"
      onClick={(event) => {
        onMenuLinkClick(event, "/");
        onNavigate?.();
      }}
      className={clsx(
        "group inline-flex min-h-[44px] items-center gap-2.5 rounded-lg",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
        className
      )}
    >
      <span
        aria-hidden="true"
        className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-500 font-display text-body-md font-bold text-white
                   transition-transform duration-200 ease-out group-hover:-rotate-6"
      >
        d
      </span>
      <span className="font-display text-heading-lg font-semibold tracking-tight text-ink">
        davysz<span className="text-accent" aria-hidden="true">.</span>
      </span>
      <span className="sr-only">{t("a11y.home")}</span>
    </a>
  );
};
