import { useTranslation } from "react-i18next";
import { ContactCta } from "../contact-cta";
import { Link } from "../link";
import { Toggle } from "../toggle";
import { ThemeToggle } from "../theme-toggle";
import { Wordmark } from "../wordmark";
import { getLinks, SECTION_IDS } from "./constants";
import { useActiveSection } from "../../hooks/useActiveSection/use-active-section";
import {
  onMenuLinkClick,
  sectionHref,
  useIsHome,
} from "../../hooks/useRoute/use-route";

/**
 * Barra do desktop: marca à esquerda, destinos no meio, controles e CTA à
 * direita. Antes tudo se alinhava à direita e a barra não tinha marca.
 *
 * Os controles de idioma e tema ficam separados dos links por um divisor:
 * são preferências da interface, não destinos.
 */
export const WebNavigationBar: React.FC = () => {
  const { t } = useTranslation("component");
  const isHome = useIsHome();
  // Dentro de um artigo nenhuma seção da home está montada: procurar por elas
  // ali é trabalho que nunca termina.
  const active = useActiveSection(SECTION_IDS, isHome);

  return (
    <div className="w-full border-b border-line/70 bg-page/80 backdrop-blur-md">
      <nav
        className="mx-auto flex w-full max-w-content items-center justify-between gap-6 px-6 py-3 2xl:px-0"
        aria-label={t("a11y.mainNavigation")}
      >
        <Wordmark />

        <ul className="flex items-center gap-1">
          {getLinks(t).map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                onClick={(event) => onMenuLinkClick(event, link.href)}
                active={active !== null && link.href === sectionHref(active)}
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <div className="flex items-center">
            <Toggle />
            <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />
            <ThemeToggle />
          </div>
          <ContactCta compact />
        </div>
      </nav>
    </div>
  );
};
