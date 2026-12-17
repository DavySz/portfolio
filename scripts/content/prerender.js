/**
 * Gera um HTML por rota, a partir do `index.html` do build.
 *
 * O site é uma SPA renderizada no cliente: o HTML servido é sempre a mesma
 * casca vazia. Com rota por hash isso não tinha conserto — todas as URLs eram
 * a home. Com caminhos de verdade, cada artigo pode ter o seu HTML, com o
 * metadado certo já no que o servidor entrega.
 *
 * É a opção C1 do achado A29: só metadado, corpo continua vazio. Quem executa
 * JS (inclusive o Google) recebe a página inteira como sempre; quem não
 * executa — a maioria dos scrapers de rede social — passa a receber o cartão
 * certo em vez do cartão da home.
 *
 * Roda no `postbuild`, depois do Vite. Uso: yarn content:prerender
 */
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseCatalog, parseThumbImports } from "./lib/catalog.js";
import {
  appendToHead,
  imagePreloadTag,
  indexAssets,
  languagePreloadScript,
  setCanonical,
  setMeta,
  setTitle,
  stripInjected,
} from "./lib/markup.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = resolve(ROOT, "dist");
const CATALOG = resolve(ROOT, "src/content/articles/index.ts");
/** Gerado pelo Vite com `build.manifest`; apagado no fim deste script. */
const MANIFEST = resolve(DIST, ".vite/manifest.json");

/** Espelha `SITE_ORIGIN` de `src/shared/site.ts`; mudam juntos. */
const SITE = "https://davysz.com";
const AUTHOR = "Davy de Souza Assunção";

/*
 * Retrato do hero no desktop, o elemento LCP dali. Espelha o `<img>` de
 * `src/pages/home/hero/index.tsx` (`ResponsiveImage` com `width={1000}` e
 * `sizes="420px"`) e o `DESKTOP_QUERY` de `useMobile`: abaixo de 1280px o
 * retrato nem é renderizado, e o preload seria download à toa.
 */
const HERO_IMAGE = {
  src: "src/assets/user.webp",
  half: "src/assets/user@half.webp",
  width: 1000,
  sizes: "420px",
  media: "(min-width: 1280px)",
};

/** Os chunks de tradução que o `src/i18n` importa sob demanda. */
const LOCALE_SOURCES = {
  pt: ["src/pages/home/locales/pt.json", "src/components/locales/pt.json"],
};
/** Espelha `STORAGE_KEY` de `src/i18n/index.ts`. */
const LANGUAGE_STORAGE_KEY = "davysz:language";

/*
 * Conteúdo da 404.
 *
 * É uma página estática de verdade: o script do app é removido, então o SPA
 * não monta. Sem isso o React renderizaria a home dentro do `#root` e a 404
 * viraria uma capa por cima de uma página inteira rodando atrás — com canvas,
 * observers e tudo.
 *
 * Estilo em atributo `style` e não em classe do Tailwind: o CSS é purgado a
 * partir dos arquivos fonte, e classe escrita dentro de uma string de script
 * não é varrida — sairia sem estilo nenhum.
 */
const NOT_FOUND = {
  title: "Page not found",
  description: "This address does not exist on davysz.com.",
  markup: `<div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1rem;font-family:Inter,system-ui,sans-serif;background:#fbfafd;text-align:center;padding:1.5rem">
      <p style="font-family:'Space Grotesk',Inter,sans-serif;font-size:4.5rem;font-weight:700;letter-spacing:-0.04em;margin:0;color:#7947DF">404</p>
      <h1 style="font-size:1.5rem;font-weight:600;color:#0f0d1a;margin:0">Page not found</h1>
      <p style="color:#4B5563;margin:0;max-width:34rem;line-height:1.6">This address does not exist. It may have moved, or the link may be wrong.</p>
      <p lang="pt-BR" style="color:#4B5563;margin:0;max-width:34rem;line-height:1.6">Este endereço não existe. Ele pode ter mudado, ou o link pode estar errado.</p>
      <a href="/" style="margin-top:1rem;border-radius:999px;background:#7947DF;padding:.75rem 1.75rem;font-weight:600;color:#fff;text-decoration:none">Back to home</a>
    </div>`,
};

/** Arquivo servido de uma entrada do manifest do Vite, ou aborta. */
const builtFile = (manifest, source) => {
  const entry = manifest[source];
  if (!entry?.file) {
    console.error(`[content:prerender] ${source} não está no manifest do build`);
    process.exit(1);
  }
  return `/${entry.file}`;
};

const manifest = JSON.parse(
  await readFile(MANIFEST, "utf8").catch(() => {
    console.error(
      "[content:prerender] dist/.vite/manifest.json não existe — rode `yarn build`"
    );
    process.exit(1);
  })
);

/* `stripInjected`: rodar este script duas vezes sobre o mesmo dist não
   duplica o que ele acrescenta. */
const shell = stripInjected(await readFile(resolve(DIST, "index.html"), "utf8"));
const catalogSource = await readFile(CATALOG, "utf8");
const thumbImports = parseThumbImports(catalogSource);
const thumbIndex = indexAssets(await readdir(resolve(DIST, "assets")));
const articles = parseCatalog(catalogSource);

/* Pré-carregamento do português, para quem vai lê-lo. Vai na home e nos
   artigos — qualquer entrada do site espera a tradução antes de pintar. */
const languagePreload = languagePreloadScript({
  storageKey: LANGUAGE_STORAGE_KEY,
  language: "pt",
  hrefs: LOCALE_SOURCES.pt.map((source) => builtFile(manifest, source)),
});

if (!articles.length || articles.some((a) => !a.slug || !a.en?.title)) {
  console.error("[content:prerender] catálogo ilegível — o formato mudou?");
  process.exit(1);
}

// ------------------------------------------------------------------- home
// A casca já vem com os valores da home; só as URLs absolutas são fixadas,
// para o canonical não depender do que o runtime fizer.
let home = setCanonical(shell, `${SITE}/`);
home = setMeta(home, "property", "og:url", `${SITE}/`);
home = setMeta(home, "name", "twitter:url", `${SITE}/`);
home = appendToHead(
  home,
  imagePreloadTag({
    srcset:
      `${builtFile(manifest, HERO_IMAGE.half)} ${HERO_IMAGE.width / 2}w, ` +
      `${builtFile(manifest, HERO_IMAGE.src)} ${HERO_IMAGE.width}w`,
    sizes: HERO_IMAGE.sizes,
    media: HERO_IMAGE.media,
  })
);
home = appendToHead(home, languagePreload);
await writeFile(resolve(DIST, "index.html"), home);

// --------------------------------------------------------------- artigos

for (const article of articles) {
  /*
   * Inglês sempre, porque é o que o runtime faz: o i18n cai em `en` por
   * padrão, e o leitor do artigo lê `meta[language]`. Usar aqui o idioma do
   * CORPO faria o HTML servido dizer uma coisa e o `useSEO` dizer outra na
   * mesma rota. Título e resumo existem nos dois idiomas desde sempre; o que
   * pode não estar traduzido é o texto, e isso não entra no cartão.
   */
  const text = article.en;
  const url = `${SITE}/artigos/${article.slug}`;
  const thumbFile = article.thumb && thumbImports.get(article.thumb);
  const image = (thumbFile && thumbIndex.get(thumbFile)) || "/images/og-card.png";

  let html = shell;
  html = setTitle(html, `${text.title} | ${AUTHOR}`);
  html = setCanonical(html, url);
  html = setMeta(html, "name", "description", text.excerpt);
  html = setMeta(html, "name", "keywords", text.tag);
  html = setMeta(html, "name", "author", AUTHOR);
  html = setMeta(html, "property", "og:type", "article");
  html = setMeta(html, "property", "og:title", `${text.title} | ${AUTHOR}`);
  html = setMeta(html, "property", "og:description", text.excerpt);
  html = setMeta(html, "property", "og:url", url);
  html = setMeta(html, "property", "og:locale", "en_US");
  html = setMeta(html, "property", "og:locale:alternate", "pt_BR");
  html = setMeta(html, "property", "og:image", `${SITE}${image}`);
  html = setMeta(html, "name", "twitter:image", `${SITE}${image}`);
  html = setMeta(html, "name", "twitter:title", `${text.title} | ${AUTHOR}`);
  html = setMeta(html, "name", "twitter:description", text.excerpt);
  html = setMeta(html, "name", "twitter:url", url);
  html = appendToHead(html, languagePreload);

  const dir = resolve(DIST, "artigos", article.slug);
  await mkdir(dir, { recursive: true });
  await writeFile(resolve(dir, "index.html"), html);
}

// ------------------------------------------------------------------- 404
// A Vercel serve `404.html` com status 404 para qualquer caminho sem arquivo.
// É de propósito que NÃO há rewrite genérico para o index.html: uma rota
// inexistente que responde 200 com a home ensina o buscador que qualquer URL
// existe, e foi justamente disso que A29 tirou o site.
let notFound = setTitle(shell, `${NOT_FOUND.title} | ${AUTHOR}`);
notFound = setMeta(notFound, "name", "description", NOT_FOUND.description);
notFound = setMeta(notFound, "name", "robots", "noindex, follow");
notFound = setCanonical(notFound, `${SITE}/`);
notFound = notFound.replace(
  '<div id="root"></div>',
  `<div id="root">${NOT_FOUND.markup}</div>`
);
// Sem o script do app: esta página não é a SPA, é uma página só.
notFound = notFound.replace(/<script[^>]*type="module"[^>]*><\/script>/g, "");
await writeFile(resolve(DIST, "404.html"), notFound);

// O manifest só serve a este script; não precisa ser publicado.
await rm(resolve(DIST, ".vite"), { recursive: true, force: true });

console.log(
  `[content:prerender] ${articles.length} artigos + home + 404 em dist/`
);
