import { useEffect, useState } from "react";

/** Quanto tempo depois da troca de rota o título novo ainda é anunciado, em ms. */
const ANNOUNCE_WINDOW = 5000;

/**
 * Texto para a região viva que anuncia a página nova.
 *
 * Mover o foco para o `<main>` (ver `focusPage` em `use-route.ts`) não basta:
 * o leitor de tela anuncia "principal" e nada mais, e a pessoa não sabe em que
 * página caiu (WCAG 4.1.3). O que identifica a página é o `<title>`, que o
 * `useSEO` só escreve depois do render — e, no artigo, depois do conteúdo
 * lazy chegar. Por isso a espera é pelo título mudar, não por um tempo fixo.
 *
 * Só trocas de CAMINHO contam. Âncoras da home e seções do mesmo artigo mudam
 * o hash sem mudar de página, e anunciar o mesmo título a cada clique no menu
 * seria ruído.
 */
export const useRouteAnnouncement = (): string => {
  const [message, setMessage] = useState("");

  useEffect(() => {
    let lastPath = window.location.pathname;
    let pendingUntil = 0;

    const onNavigate = () => {
      if (window.location.pathname === lastPath) return;
      lastPath = window.location.pathname;
      pendingUntil = Date.now() + ANNOUNCE_WINDOW;
    };

    /* Não desarma no primeiro título: o artigo pode escrever um provisório
       enquanto o conteúdo carrega e o definitivo logo depois. Dentro da
       janela vale o último, e o `setMessage` com o mesmo texto não re-renderiza. */
    const observer = new MutationObserver(() => {
      if (Date.now() > pendingUntil) return;
      setMessage(document.title);
    });
    observer.observe(document.head, {
      subtree: true,
      childList: true,
      characterData: true,
    });

    window.addEventListener("popstate", onNavigate);

    return () => {
      observer.disconnect();
      window.removeEventListener("popstate", onNavigate);
    };
  }, []);

  return message;
};
