import type { TFunction } from "i18next";
import { sectionHref } from "../../hooks/useRoute/use-route";

/** Seções observadas pelo scroll-spy, na ordem do documento. */
export const SECTION_IDS = [
  "self",
  "career",
  "services",
  "work",
  "skills",
  "projects",
  "articles",
];

/**
 * Os destinos do menu, na ordem em que aparecem.
 *
 * "Início" saiu da lista no rebranding: a marca (`Wordmark`) no canto
 * esquerdo é o caminho para o topo, como em qualquer site — repetir como
 * link gastava espaço justamente na barra que já estourava em português.
 *
 * Os `href` passam por `sectionHref` em vez de serem `#self` escritos à mão:
 * um fragmento puro é relativo ao documento atual, e o menu também é servido
 * dentro dos artigos — lá `#self` virava uma seção inexistente daquele texto.
 */
export const getLinks = (t: TFunction<"component", undefined>) => [
  {
    href: sectionHref("self"),
    label: t("navigation-bar.about"),
  },
  {
    href: sectionHref("career"),
    label: t("navigation-bar.career"),
  },
  {
    href: sectionHref("services"),
    label: t("navigation-bar.services"),
  },
  {
    href: sectionHref("work"),
    label: t("navigation-bar.work"),
  },
  {
    href: sectionHref("skills"),
    label: t("navigation-bar.skills"),
  },
  {
    href: sectionHref("projects"),
    label: t("navigation-bar.projects"),
  },
  {
    href: sectionHref("articles"),
    label: t("navigation-bar.articles"),
  },
];
