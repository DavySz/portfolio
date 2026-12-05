/**
 * Escrita de HTML e XML pelos scripts de conteúdo.
 *
 * Funções puras sobre string, separadas dos scripts para poderem ser testadas
 * sem ler nem escrever o `dist/`.
 */

export const escapeAttr = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

export const escapeXml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** Acrescenta um trecho ao fim do `<head>`. */
export const appendToHead = (html, snippet) =>
  html.replace("</head>", `    ${snippet}\n  </head>`);

/**
 * Troca o conteúdo de uma meta que JÁ existe no HTML, ou a acrescenta.
 *
 * Trocar em vez de acrescentar é o que garante "cada meta uma vez por
 * página".
 */
export const setMeta = (html, attr, name, content) => {
  const pattern = new RegExp(`<meta\\s+[^>]*${attr}="${name}"[^>]*>`, "i");
  const tag = `<meta ${attr}="${name}" content="${escapeAttr(content)}" />`;

  if (pattern.test(html)) return html.replace(pattern, () => tag);
  return appendToHead(html, tag);
};

export const setTitle = (html, title) =>
  html.replace(
    /<title>[\s\S]*?<\/title>/i,
    () => `<title>${escapeAttr(title)}</title>`
  );

export const setCanonical = (html, href) => {
  const tag = `<link rel="canonical" href="${escapeAttr(href)}" />`;
  const pattern = /<link\s+rel="canonical"[^>]*>/i;
  if (pattern.test(html)) return html.replace(pattern, () => tag);
  return appendToHead(html, tag);
};

/**
 * Índice "nome sem hash" → caminho servido, a partir dos arquivos de
 * `dist/assets`: `micro-thumb.W0WowYVi.webp` → `/assets/micro-thumb.W0WowYVi.webp`.
 *
 * O primeiro arquivo de cada nome vence, então `micro-thumb@half` não
 * sobrescreve `micro-thumb`.
 */
export const indexAssets = (files) => {
  const index = new Map();
  for (const file of files) {
    const base = file.replace(/\.[^.]+\.(webp|svg|png|jpe?g)$/i, "");
    if (!index.has(base)) index.set(base, `/assets/${file}`);
  }
  return index;
};

/**
 * `<link rel="preload">` de imagem responsiva.
 *
 * O `#root` chega vazio: sem isto a imagem do LCP só é descoberta depois que
 * o JS baixa, executa e renderiza. `imagesrcset`/`imagesizes` precisam
 * espelhar os atributos do `<img>`, senão o navegador baixa uma largura no
 * preload e outra no elemento.
 */
export const imagePreloadTag = ({ srcset, sizes, media }) =>
  `<link rel="preload" as="image" data-prerender imagesrcset="${escapeAttr(srcset)}" ` +
  `imagesizes="${escapeAttr(sizes)}"` +
  (media ? ` media="${escapeAttr(media)}"` : "") +
  ` fetchpriority="high" />`;

/**
 * Script inline que pré-carrega os chunks de tradução de um idioma, só para
 * quem vai usá-lo.
 *
 * O `main.tsx` espera a tradução antes do primeiro render; sem a dica, quem
 * abre em português paga uma ida e volta a mais depois que o JS principal
 * chega. A regra de detecção repete `detectLanguage` de `src/i18n/index.ts`
 * (escolha salva > idioma do navegador) e as duas mudam juntas.
 */
export const languagePreloadScript = ({ storageKey, language, hrefs }) =>
  `<script data-prerender>(function(){try{var s=null;try{s=localStorage.getItem(${JSON.stringify(
    storageKey
  )})}catch(e){}var l=s==="en"||s==="pt"?s:(navigator.language||"").toLowerCase().indexOf(${JSON.stringify(
    language
  )})===0?${JSON.stringify(language)}:"en";if(l!==${JSON.stringify(
    language
  )})return;${JSON.stringify(
    hrefs
  )}.forEach(function(h){var k=document.createElement("link");k.rel="modulepreload";k.href=h;document.head.appendChild(k)})}catch(e){}})()</script>`;

/**
 * Tira o que um pré-render anterior injetou (marcado com `data-prerender`).
 *
 * Rodar `content:prerender` duas vezes sobre o mesmo `dist/` não pode
 * duplicar os preloads: as metas são trocadas no lugar, e isto faz o mesmo
 * pelas tags acrescentadas.
 */
export const stripInjected = (html) =>
  html
    .replace(/[ \t]*<script data-prerender>[\s\S]*?<\/script>\n?/g, "")
    .replace(/[ \t]*<link [^>]*data-prerender[^>]*>\n?/g, "");
