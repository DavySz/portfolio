import { useEffect, useRef, useState } from "react";
import { Button } from "../button";
import { ContactCta } from "../contact-cta";
import { Toggle } from "../toggle";
import { ThemeToggle } from "../theme-toggle";
import { Wordmark } from "../wordmark";
import { useGravityMode } from "../../hooks/useGravityMode/use-gravity-mode";
import { setGravityActive } from "../../physics/gravity-mode";
import { getLinks, SECTION_IDS } from "./constants";
import { FiMenu } from "react-icons/fi";
import type { IconType } from "react-icons";
import { AiOutlineClose } from "react-icons/ai";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useActiveSection } from "../../hooks/useActiveSection/use-active-section";
import {
  onMenuLinkClick,
  sectionHref,
  useIsHome,
} from "../../hooks/useRoute/use-route";

const MENU_ID = "mobile-menu";
const TRIGGER_ID = "mobile-menu-trigger";
/** O conteúdo da página, que fica atrás do painel: o `<main>` e o rodapé,
    que é irmão dele (landmark `contentinfo`). */
const PAGE_CONTENT_SELECTOR = "#main-content, #main-content ~ footer";
const PAGE_CONTENT_ID = "main-content";

/**
 * Para onde vai o foco quando um link do menu fecha o painel.
 *
 * Devolver ao hambúrguer, como no Esc, deixava quem usa teclado no topo da
 * página depois de escolher uma seção lá embaixo (WCAG 2.4.3). A seção vira
 * alvo de foco por programa (`tabindex="-1"`); se ela ainda não existe — o
 * link saiu de um artigo e as seções da home são lazy —, o foco fica no
 * `<main>`, que é onde a troca de rota já o deixou.
 */
const focusLanding = (id: string): void => {
  const target = id ? document.getElementById(id) : null;
  if (target) {
    if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    return;
  }
  document.getElementById(PAGE_CONTENT_ID)?.focus({ preventScroll: true });
};

const FOCUSABLE = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(",");

/**
 * `inert` tira a subárvore inteira da ordem de foco e do leitor de tela.
 * Os tipos do React 18 não conhecem o atributo (só a 19 conhece), mas em
 * minúsculas ele é repassado direto ao DOM — mesmo caso do `fetchpriority`
 * no hero. Ausente quando o menu está aberto; presente quando fechado.
 */
const inertWhenClosed = (closed: boolean) =>
  (closed ? { inert: "" } : {}) as Record<string, string>;

interface ScrollLock {
  htmlOverflow: string;
  bodyOverflow: string;
  bodyTouchAction: string;
}

/**
 * Trava o scroll guardando o que estava lá antes, como em
 * `src/physics/gravity-world.ts`.
 *
 * A versão anterior aplicava `position: fixed` no body sem salvar o `scrollY`.
 * Isso tira o body do fluxo e o reposiciona na origem: abrir o menu no meio da
 * página jogava tudo para o topo, e fechar não devolvia a posição. `overflow`
 * mais `touch-action` seguram o scroll — inclusive o de toque no iOS, que
 * ignora `overflow: hidden` sozinho — sem mexer no fluxo, então não há posição
 * a restaurar.
 */
const lockScroll = (): ScrollLock => {
  const lock: ScrollLock = {
    htmlOverflow: document.documentElement.style.overflow,
    bodyOverflow: document.body.style.overflow,
    bodyTouchAction: document.body.style.touchAction,
  };
  document.documentElement.style.overflow = "hidden";
  document.body.style.overflow = "hidden";
  document.body.style.touchAction = "none";
  return lock;
};

/** Devolve os valores anteriores, em vez de chutar `auto`. */
const restoreScroll = (lock: ScrollLock): void => {
  document.documentElement.style.overflow = lock.htmlOverflow;
  document.body.style.overflow = lock.bodyOverflow;
  document.body.style.touchAction = lock.bodyTouchAction;
};

export const MobileNavigationBar: React.FC = () => {
  const { t } = useTranslation("component");
  const [isVisible, setIsVisible] = useState(false);
  const isHome = useIsHome();
  /* O mesmo scroll-spy do desktop. Antes isto era um `useState("/")` que só
     guardava o último clique: começava num valor que nenhum link casa e
     ficava desatualizado assim que a pessoa rolava a página. */
  const active = useActiveSection(SECTION_IDS, isHome);
  const panelRef = useRef<HTMLDivElement>(null);
  /** Seção escolhida no menu; `null` quando o painel fechou de outro jeito. */
  const landingRef = useRef<string | null>(null);
  const gravity = useGravityMode();

  const toggleOptions = (): void => {
    setIsVisible((prev) => !prev);
  };

  const getIcon = (): IconType => {
    return isVisible ? AiOutlineClose : FiMenu;
  };

  const handleSelectOption = (): void => {
    toggleOptions();
  };

  /* Fechar o painel E navegar. O `onMenuLinkClick` precisa vir primeiro:
     estando fora da home ele cancela o clique e troca a rota pelo roteador,
     em vez de deixar um `<a href="/#self">` recarregar o site inteiro. */
  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ): void => {
    const separator = href.indexOf("#");
    landingRef.current = separator < 0 ? "" : href.slice(separator + 1);
    onMenuLinkClick(event, href);
    handleSelectOption();
  };

  // Esc fecha o menu: é o atalho que todo mundo tenta primeiro num painel.
  useEffect(() => {
    if (!isVisible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsVisible(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isVisible]);

  /**
   * Contrato de diálogo modal: foco entra, fica preso e volta.
   *
   * O painel já declarava `role="dialog"` e `aria-modal="true"`, mas o foco
   * continuava no hambúrguer — que está FORA do diálogo. Como `aria-modal`
   * esconde o resto da página do leitor de tela, a pessoa ficava com o foco
   * num elemento que, para ela, tinha deixado de existir.
   *
   * O `inert` vai no conteúdo da página, não na barra do topo: o ícone do
   * hambúrguer vira um X enquanto o menu está aberto e continua sendo o
   * caminho de fechar para quem usa mouse. Quem usa teclado fecha pelo botão
   * do painel ou pelo Esc, e o Tab não chega até lá.
   */
  useEffect(() => {
    if (!isVisible) return;

    const panel = panelRef.current;
    if (!panel) return;

    const content = [
      ...document.querySelectorAll<HTMLElement>(PAGE_CONTENT_SELECTOR),
    ];
    content.forEach((element) => element.setAttribute("inert", ""));

    const focusables = (): HTMLElement[] =>
      [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(
        (element) => element.getClientRects().length > 0
      );

    // O primeiro focável do painel é o botão de fechar.
    focusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") return;

      const items = focusables();
      if (!items.length) return;

      const first = items[0];
      const last = items[items.length - 1];
      const current = document.activeElement;
      const escaped = !(current instanceof Node) || !panel.contains(current);

      if (event.shiftKey && (escaped || current === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (escaped || current === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      content.forEach((element) => element.removeAttribute("inert"));

      const landing = landingRef.current;
      landingRef.current = null;
      // Um link leva o foco junto para onde ele aponta; o botão e o Esc
      // devolvem a quem abriu.
      if (landing !== null) focusLanding(landing);
      else document.getElementById(TRIGGER_ID)?.focus();
    };
  }, [isVisible]);

  // Trava só enquanto o menu está aberto. Antes isto rodava na montagem
  // mesmo com o menu fechado, escrevendo estilo inline no body sem motivo.
  useEffect(() => {
    if (!isVisible) return;
    const lock = lockScroll();
    return () => restoreScroll(lock);
  }, [isVisible]);

  return (
    <>
      {/* Barra do topo: marca e menu. Idioma e tema foram para dentro do
          painel no rebranding — na barra eles disputavam espaço com a marca,
          e são preferências que se ajusta uma vez, não a cada página. */}
      <div className="relative z-50 flex items-center justify-between w-full py-2 px-4 sm:px-6 bg-page/85 backdrop-blur-md border-b border-line/70">
        <Wordmark />
        <Button
          id={TRIGGER_ID}
          variant="secondary"
          icon={getIcon()}
          onClick={toggleOptions}
          aria-label={t(isVisible ? "a11y.closeMenu" : "a11y.openMenu")}
          aria-expanded={isVisible}
          aria-controls={MENU_ID}
        />
      </div>

      {/* Backdrop */}
      {isVisible && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40 
                     transition-all duration-300 ease-out"
          onClick={toggleOptions}
        />
      )}

      {/* Slide-in Menu Panel */}
      <div
        ref={panelRef}
        id={MENU_ID}
        role="dialog"
        aria-modal="true"
        aria-label={t("a11y.menuTitle")}
        /* Fechado o painel continua no DOM para animar, mas precisa sair da
           ordem de tabulação — senão o Tab passeia por links invisíveis. */
        {...inertWhenClosed(!isVisible)}
        className={clsx(
          "fixed top-0 right-0 h-full w-80 max-w-[90vw] z-50",
          "flex flex-col bg-page shadow-2xl shadow-black/20 dark:shadow-none dark:border-l dark:border-line",
          "transform transition-all duration-300 ease-out",
          {
            "translate-x-0": isVisible,
            "translate-x-full": !isVisible,
          }
        )}
      >
        {/* Menu Header */}
        {/* Rótulo visual em monoespaçado; o nome do diálogo continua vindo
            do `aria-label`. Era um `h3` solto, sem `h1`/`h2` acima dele. */}
        <div className="flex items-center justify-between px-6 py-3 border-b border-line">
          <p className="font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
            {t("a11y.menuTitle")}
          </p>
          <Button
            variant="secondary"
            icon={AiOutlineClose}
            onClick={toggleOptions}
            aria-label={t("a11y.closeMenu")}
          />
        </div>

        {/* Menu Content */}
        <div className="flex min-h-0 flex-1 flex-col">
          {/* Navigation Links */}
          <nav className="flex-1 overflow-y-auto py-4">
            <ul className="space-y-1 px-3">
              {getLinks(t).map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    aria-current={
                      active !== null && link.href === sectionHref(active)
                        ? "true"
                        : undefined
                    }
                    onClick={(event) => handleLinkClick(event, link.href)}
                    className={clsx(
                      "flex min-h-[52px] items-center gap-3 rounded-xl px-3 font-display text-heading-lg font-medium",
                      "transition-colors duration-200",
                      "focus:outline-none focus-visible:ring-2 focus-visible:ring-focus",
                      {
                        "bg-ink/5 text-ink":
                          active !== null && link.href === sectionHref(active),
                        "text-ink-secondary hover:bg-ink/5 hover:text-ink":
                          active === null || link.href !== sectionHref(active),
                      }
                    )}
                  >
                    {/* Ponto além da cor: o estado não depende só dela. */}
                    <span
                      aria-hidden="true"
                      className={clsx(
                        "h-1.5 w-1.5 rounded-full",
                        active !== null && link.href === sectionHref(active)
                          ? "bg-primary-500"
                          : "bg-line"
                      )}
                    />
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {/* Footer Action */}
          <div className="flex flex-col gap-4 p-6 border-t border-line bg-surface">
            <div className="flex items-center justify-between">
              <Toggle />
              <ThemeToggle />
            </div>
            <ContactCta full onNavigate={handleSelectOption} />
            {/* O easter egg no celular: lá não há teclado para o Konami, e o
                link do rodapé só derruba o próprio rodapé, que já está no
                chão. Daqui ele derruba a tela em que a pessoa estava. */}
            {gravity.available && !gravity.active && (
              <button
                type="button"
                onClick={() => {
                  setIsVisible(false);
                  setGravityActive(true);
                }}
                className="min-h-[44px] self-center font-sans text-body-sm text-ink-muted underline decoration-dotted underline-offset-4 transition-colors duration-200 hover:text-accent-strong
                           focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
              >
                {t("gravity.enable")}
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
