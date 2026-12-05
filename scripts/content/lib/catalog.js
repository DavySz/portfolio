/**
 * Leitura do catálogo de artigos (`src/content/articles/index.ts`) por regex.
 *
 * Os scripts de conteúdo rodam em Node puro, antes de qualquer transpilação,
 * e o catálogo importa imagens que só o Vite sabe resolver — importá-lo
 * exigiria subir um bundler só para ler metadado. O catálogo é um literal
 * estável; se ele virar algo dinâmico, quem chama quebra de forma barulhenta
 * (cada script confere a contagem lida).
 *
 * Vive aqui, e não dentro de cada script, por dois motivos: os scripts leem
 * arquivos no topo do módulo, então importá-los num teste os executaria; e o
 * `build-feeds.js` tinha a sua própria regex, que divergia desta — um título
 * com `\"` quebrava o RSS e não o pré-render.
 */

/** Um literal de string entre aspas duplas, com escapes. */
const STRING = String.raw`"((?:[^"\\]|\\.)*)"`;

/**
 * Desfaz os escapes de um literal de string do TypeScript.
 *
 * Só o que um título ou resumo pode trazer: aspas, barra invertida e quebras.
 */
export const unescapeLiteral = (value) =>
  value.replace(/\\(.)/g, (_, char) =>
    char === "n" ? "\n" : char === "t" ? "\t" : char
  );

/** Valor de `chave: "..."` no trecho, aceitando quebra de linha após os dois-pontos. */
const field = (chunk, key) => {
  const raw = chunk.match(new RegExp(`\\b${key}:\\s*\\n?\\s*${STRING}`))?.[1];
  return raw === undefined ? undefined : unescapeLiteral(raw);
};

/** O objeto `en: { ... }` ou `pt: { ... }` de um artigo. */
const translation = (block, code) => {
  const start = block.indexOf(`${code}: {`);
  if (start < 0) return {};
  const chunk = block.slice(start, block.indexOf("}", start));
  return {
    title: field(chunk, "title"),
    excerpt: field(chunk, "excerpt"),
    tag: field(chunk, "tag"),
  };
};

/**
 * Lê os artigos do código-fonte do catálogo.
 *
 * Devolve todos os blocos, inclusive os incompletos: decidir se um campo
 * faltando é erro é de quem chama.
 */
export const parseCatalog = (raw) => {
  /* Checkout no Windows (`core.autocrlf`) traz o arquivo com CRLF, e as
     regex abaixo contam com `\n`: sem normalizar, nenhum artigo era lido e o
     `prebuild` abortava nessa máquina. */
  const source = raw.replace(/\r\n/g, "\n");
  const start = source.indexOf("export const ARTICLES");
  const end = source.indexOf("export const findArticle");
  const body =
    start < 0 ? source : source.slice(start, end < 0 ? undefined : end);

  return body
    .split(/\n  \{\n/)
    .slice(1)
    .map((block) => ({
      slug: field(block, "slug"),
      date: field(block, "date"),
      thumb: block.match(/thumb:\s*\{\s*src:\s*(\w+)/)?.[1],
      bodies: block.match(/bodies:\s*\[([^\]]*)\]/)?.[1] ?? "",
      en: translation(block, "en"),
      pt: translation(block, "pt"),
    }));
};

/**
 * Mapeia o identificador de cada import de imagem para o nome do arquivo
 * fonte, sem extensão: `MicroThumb` → `micro-thumb`.
 */
export const parseThumbImports = (source) => {
  const map = new Map();
  for (const m of source.matchAll(
    /import\s+(\w+)\s+from\s+"[^"]*\/([^/"]+)\.(webp|svg|png|jpe?g)"/g
  )) {
    map.set(m[1], m[2]);
  }
  return map;
};
