import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { FaMedium } from "react-icons/fa";
import { MdArrowBack } from "react-icons/md";
import { Text } from "../../components/text";
import { Button } from "../../components/button";
import { Loading } from "../../components/loading";
import { useSEO } from "../../hooks";
import type { Language } from "../../i18n";
import {
  articleHref,
  goToSection,
  isAppRoute,
  isPlainLeftClick,
  navigate,
} from "../../hooks/useRoute/use-route";
import { ArticleLink } from "../../components/article-link";
import { absoluteUrl, articleUrl } from "../../shared/site";
import { useReducedMotion } from "../../hooks/useReducedMotion/use-reduced-motion";
import { formatCatalogDate } from "../../shared/date";
import { ArticleToc } from "../../components/article-toc";
import { ReadingProgress } from "../../components/reading-progress";
import {
  findArticle,
  findNeighbours,
  loadArticleContent,
} from "../../content/articles";
import type { ArticleContent } from "../../content/articles";
import type { ArticlePageProps } from "./types";

const AUTHOR = "Davy de Souza Assunção";

export const ArticlePage: React.FC<ArticlePageProps> = ({ slug, heading }) => {
  const { t, i18n } = useTranslation("component");
  const language: Language = i18n.language === "pt" ? "pt" : "en";
  const meta = findArticle(slug);
  const text = meta?.[language];
  const { previous, next } = findNeighbours(slug);
  const [content, setContent] = useState<ArticleContent | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  /** Resultado do último "copiar código", para a região viva. */
  const [copyStatus, setCopyStatus] = useState("");
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    // Trocar de artigo mantém a página montada: o scroll precisa voltar ao
    // topo. Pular para uma seção do mesmo artigo é tratado logo abaixo.
    if (!heading) window.scrollTo({ top: 0 });
    // heading de propósito fora das dependências: só o artigo dispara isto
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug]);

  /**
   * Leva até a seção quando a rota traz uma.
   *
   * Depende do conteúdo porque o HTML do artigo chega por import dinâmico: o
   * heading só existe no DOM depois que ele monta.
   */
  useEffect(() => {
    if (!heading || !content) return;
    const target = document.getElementById(heading);
    /* A opção passada em JS vence o `scroll-behavior` do CSS, então o bloco de
       `prefers-reduced-motion` do index.css não alcança esta chamada: quem
       pediu menos movimento continuava vendo a página deslizar. */
    target?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
  }, [heading, content, reducedMotion]);

  useEffect(() => {
    let cancelled = false;
    setContent(null);
    setFailed(false);

    loadArticleContent(slug, language)
      .then((loaded) => {
        if (cancelled) return;
        if (loaded) setContent(loaded);
        else setFailed(true);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, language]);

  /**
   * Faz os links internos do texto navegarem pela SPA.
   *
   * O HTML do artigo é gerado no build e não passa pelo React, então os
   * `[outro artigo](/artigos/<slug>)` viravam `<a href>` cru: cada um
   * recarregava o site inteiro — bundle, i18n, canvas e tudo — para trocar de
   * texto. A delegação é um listener só no contêiner, em vez de um por link.
   *
   * Sai de fora tudo que não é rota da SPA: externo, `mailto:`, download,
   * `target` próprio, âncora da própria página e caminho servido por arquivo.
   */
  useEffect(() => {
    const container = contentRef.current;
    if (!container) return;

    const onClick = (event: MouseEvent) => {
      if (!isPlainLeftClick(event)) return;

      const target = event.target as Element | null;
      const anchor = target?.closest?.("a");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Só o fragmento mudou: é âncora desta página, e o navegador resolve.
      if (url.pathname === window.location.pathname) return;
      if (!isAppRoute(url.pathname)) return;

      event.preventDefault();
      navigate(`${url.pathname}${url.search}${url.hash}`);
    };

    container.addEventListener("click", onClick);
    return () => container.removeEventListener("click", onClick);
  }, [content]);

  /**
   * Acrescenta um botão de copiar à barra de cada bloco de código.
   *
   * O HTML do artigo é gerado no build e não passa pelo React, então o botão
   * é injetado aqui — depois que o conteúdo entra no DOM. Fica contido: tudo
   * que é criado é removido na limpeza do efeito.
   */
  useEffect(() => {
    if (!content) return;

    const blocks = [
      ...document.querySelectorAll<HTMLElement>(".article-code"),
    ];
    const cleanups: Array<() => void> = [];

    for (const block of blocks) {
      const bar = block.querySelector(".article-code-bar");
      const code = block.querySelector("code");
      if (!bar || !code) continue;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "article-code-copy";
      button.textContent = t("article.copy");
      /* Todos os botões diziam só "Copiar": numa lista de controles do leitor
         de tela, eram indistinguíveis. O nome leva a linguagem do bloco. */
      // Só com linguagem: sem ela o rótulo do bloco é o genérico "Código", e
      // "Copiar código: Código" seria ruído.
      const name = block.dataset.language
        ? block.querySelector(".article-code-lang")?.textContent
        : null;
      if (name) {
        button.setAttribute(
          "aria-label",
          t("article.copyCode", { language: name })
        );
      }

      let resetTimer = 0;
      const onClick = async () => {
        let result: string;
        try {
          await navigator.clipboard.writeText(code.textContent ?? "");
          result = t("article.copied");
        } catch {
          result = t("article.copyFailed");
        }
        button.textContent = result;
        // A troca do texto do botão não é anunciada; a região viva é.
        setCopyStatus(result);
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          button.textContent = t("article.copy");
          setCopyStatus("");
        }, 2000);
      };

      button.addEventListener("click", onClick);
      bar.appendChild(button);

      cleanups.push(() => {
        window.clearTimeout(resetTimer);
        button.removeEventListener("click", onClick);
        button.remove();
      });
    }

    return () => cleanups.forEach((cleanup) => cleanup());
  }, [content, t]);

  /**
   * SEO do artigo. Sem isto, todo link compartilhado mostrava o título e a
   * imagem da home — oito artigos com o mesmo cartão.
   */
  useSEO(
    useMemo(
      () =>
        meta && text
          ? {
              title: `${text.title} | ${AUTHOR}`,
              description: text.excerpt,
              keywords: text.tag,
              /* og:image precisa de URL ABSOLUTA: o `src` do thumb é um
                 caminho de raiz (`/assets/...`) e scraper de rede social
                 descarta caminho relativo. */
              image: absoluteUrl(meta.thumb?.src ?? "/images/og-card.png"),
              url: articleUrl(meta.slug),
              /* A16: o canonical é sempre o próprio site. Antes apontava
                 para o Medium nos quatro publicados lá, o que mandava o
                 buscador indexar a plataforma e ignorar esta página. */
              canonicalUrl: articleUrl(meta.slug),
              type: "article",
            }
          : {},
      [meta, text]
    )
  );

  /* "Voltar" dizia história, mas ia para a home. Agora o rótulo e o destino
     concordam: a lista de artigos. */
  const goToArticles = () => {
    goToSection("articles");
  };

  if (!meta || !text || failed) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-6 px-6 py-24">
        <Text as="h1" variant="sectionTitle" color="primary" align="center">
          {t("article.notFound")}
        </Text>
        <Button variant="secondary" icon={MdArrowBack} onClick={goToArticles}>
          {t("article.allArticles")}
        </Button>
      </div>
    );
  }

  const published = formatCatalogDate(meta.date, i18n.language, {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="mx-auto w-full max-w-7xl px-6 py-12 md:py-16">
      {content && <ReadingProgress />}
      <p role="status" className="sr-only">
        {copyStatus}
      </p>

      <div className="xl:grid xl:grid-cols-[1fr_16rem] xl:gap-12">
        <article className="mx-auto w-full max-w-3xl">
      <div className="mb-10">
        <Button variant="tertiary" icon={MdArrowBack} onClick={goToArticles}>
          {t("article.allArticles")}
        </Button>
      </div>

      <header className="mb-10 border-b border-line pb-8">
        <p className="mb-4 font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-accent">
          {text.tag}
        </p>

        <Text
          as="h1"
          variant="heroTitle"
          color="primary"
          className="mb-5 text-display-sm md:text-display-lg text-balance"
        >
          {text.title}
        </Text>

        <Text
          as="p"
          variant="sectionDescription"
          color="secondary"
          className="mb-6 text-body-md md:text-body-lg"
        >
          {text.excerpt}
        </Text>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-sans text-body-sm text-ink-muted">
          <time dateTime={meta.date}>{published}</time>
          {content && (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {t("article.readingTime", { minutes: content.readingMinutes })}
              </span>
            </>
          )}
          {meta.mediumUrl && (
            <>
              <span aria-hidden="true">·</span>
              <a
                href={meta.mediumUrl}
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex items-center gap-2 text-accent underline underline-offset-4
                           transition-colors duration-300 hover:text-accent-strong
                           focus:outline-none focus:ring-2 focus:ring-focus focus:ring-offset-2 focus:ring-offset-page"
              >
                <FaMedium aria-hidden="true" />
                {t("article.readOnMedium")}
                {/* Mesmo aviso dos outros links externos do site. */}
                <span className="sr-only"> ({t("a11y.opensInNewTab")})</span>
              </a>
            </>
          )}
        </div>
      </header>

      {content && content.language !== language && (
        /* Honesto em vez de esconder: o artigo existe e é legível, só não
           está traduzido ainda. */
        <p className="mb-8 rounded-xl border border-primary-200 bg-accent/10 px-4 py-3 font-sans text-body-sm text-accent-strong">
          {t("article.onlyInPortuguese")}
        </p>
      )}

      {content ? (
        <div
          ref={contentRef}
          /* Os artigos são escritos em português, mesmo com a interface em
             inglês: marcar o idioma aqui é o que faz leitor de tela e tradutor
             do navegador tratarem o texto corretamente. */
          lang={content.language === "pt" ? "pt-BR" : "en"}
          className="article-content"
          dangerouslySetInnerHTML={{ __html: content.html }}
        />
      ) : (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loading size="lg" />
        </div>
      )}

      {/* Sem isto o artigo termina no vazio: o único caminho era o botão
          "Voltar" lá no topo.

          O nome era "Todos os artigos", que é o rótulo daquele botão e o
          destino da LISTA. Aqui dentro só há o anterior e o próximo, e quem
          pula de landmark em landmark ouvia a promessa errada. */}
      <nav
        aria-label={t("article.moreArticles")}
        className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2"
      >
        {previous ? (
          <ArticleLink
            href={articleHref(previous.slug)}
            className="group rounded-xl border border-line p-4 transition-colors duration-300 hover:border-primary-300 hover:bg-accent/10
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <span className="font-mono text-body-xs uppercase tracking-wider text-ink-muted">
              {t("article.previous")}
            </span>
            <span className="mt-1 block font-sans text-body-md font-semibold text-ink group-hover:text-accent-strong">
              {previous[language].title}
            </span>
          </ArticleLink>
        ) : (
          <span />
        )}

        {next && (
          <ArticleLink
            href={articleHref(next.slug)}
            className="group rounded-xl border border-line p-4 text-right transition-colors duration-300 hover:border-primary-300 hover:bg-accent/10
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-focus"
          >
            <span className="font-mono text-body-xs uppercase tracking-wider text-ink-muted">
              {t("article.next")}
            </span>
            <span className="mt-1 block font-sans text-body-md font-semibold text-ink group-hover:text-accent-strong">
              {next[language].title}
            </span>
          </ArticleLink>
        )}
      </nav>
        </article>

        {content && (
          <aside className="hidden xl:block">
            <ArticleToc
              headings={content.headings}
              label={t("article.toc")}
            />
          </aside>
        )}
      </div>
    </div>
  );
};
