import { useTranslation } from "react-i18next";
import type { SkillCardProps } from "./types";

/**
 * Uma tecnologia, como pílula.
 *
 * Rebranding: eram quadrados de 150px com o logo na cor oficial de cada
 * marca — oito cores de terceiros disputando com a da marca, e uma grade que
 * ocupava a tela inteira para dizer oito palavras. Agora o ícone é
 * monocromático (`currentColor`) e a pílula cabe em grupos por área.
 *
 * Continua sendo link de verdade, para a documentação da ferramenta.
 */
export const SkillCard: React.FC<SkillCardProps> = ({ data }) => {
  const { t } = useTranslation("component");
  const Icon = data.icon;

  return (
    <a
      href={data.link}
      target="_blank"
      rel="noreferrer noopener"
      className="group inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-line bg-surface-raised py-2 pl-3 pr-4
                 font-sans text-body-sm font-medium text-ink
                 transition-colors duration-200 ease-out
                 hover:border-accent/60 hover:text-accent-strong
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page"
    >
      <Icon
        size={16}
        aria-hidden="true"
        className="shrink-0 text-ink-muted transition-colors duration-200 group-hover:text-accent"
      />
      {data.title}
      <span className="sr-only"> — {t("a11y.opensInNewTab")}</span>
    </a>
  );
};
