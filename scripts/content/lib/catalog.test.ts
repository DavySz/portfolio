import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { parseCatalog, parseThumbImports, unescapeLiteral } from "./catalog.js";

/** Um catálogo mínimo no mesmo formato do real. */
const catalogo = (artigos: string) => `import MicroThumb from "../../assets/micro-thumb.webp";

export const ARTICLES: ArticleMeta[] = [
${artigos}
];

export const findArticle = (slug: string) => ARTICLES.find((a) => a.slug === slug);
`;

const ARTIGO = `  {
    slug: "micro-frontends",
    date: "2026-01-02",
    thumb: { src: MicroThumb, half: MicroThumbHalf },
    bodies: ["pt", "en"],
    en: {
      title: "Micro Frontends",
      excerpt:
        "Splitting a giant frontend.",
      tag: "Architecture",
    },
    pt: {
      title: "Micro Frontends",
      excerpt: "Dividindo um frontend gigante.",
      tag: "Arquitetura",
    },
  },`;

describe("parseCatalog", () => {
  it("lê os campos do artigo, inclusive valor na linha seguinte", () => {
    const [artigo] = parseCatalog(catalogo(ARTIGO));

    expect(artigo).toEqual({
      slug: "micro-frontends",
      date: "2026-01-02",
      thumb: "MicroThumb",
      bodies: '"pt", "en"',
      en: {
        title: "Micro Frontends",
        excerpt: "Splitting a giant frontend.",
        tag: "Architecture",
      },
      pt: {
        title: "Micro Frontends",
        excerpt: "Dividindo um frontend gigante.",
        tag: "Arquitetura",
      },
    });
  });

  // A regex antiga do RSS parava na primeira aspa: o título saía cortado.
  it("lê título com aspas escapadas e devolve sem a barra", () => {
    const [artigo] = parseCatalog(
      catalogo(ARTIGO.replace('title: "Micro Frontends",\n      excerpt: "Dividindo', 'title: "O \\"efeito\\" ENEM",\n      excerpt: "Dividindo'))
    );

    expect(artigo.pt.title).toBe('O "efeito" ENEM');
  });

  // Checkout no Windows com core.autocrlf: nenhum artigo era lido.
  it("aceita quebras de linha CRLF", () => {
    const artigos = parseCatalog(catalogo(ARTIGO).replace(/\n/g, "\r\n"));

    expect(artigos).toHaveLength(1);
    expect(artigos[0].slug).toBe("micro-frontends");
  });

  it("devolve bloco incompleto sem inventar valor", () => {
    const [artigo] = parseCatalog(
      catalogo(`  {\n    slug: "sem-data",\n  },`)
    );

    expect(artigo.slug).toBe("sem-data");
    expect(artigo.date).toBeUndefined();
    expect(artigo.en).toEqual({});
  });

  /* O catálogo real é a fonte de verdade dos scripts de conteúdo: se o
     formato dele mudar, isto quebra antes do `prebuild` quebrar. */
  it("lê o catálogo real por completo", () => {
    const fonte = readFileSync(
      resolve(__dirname, "../../../src/content/articles/index.ts"),
      "utf8"
    );
    const artigos = parseCatalog(fonte);

    expect(artigos.length).toBeGreaterThan(0);
    for (const artigo of artigos) {
      expect(artigo.slug).toMatch(/^[a-z0-9-]+$/);
      expect(artigo.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(artigo.en.title).toBeTruthy();
      expect(artigo.pt.title).toBeTruthy();
    }
  });
});

describe("parseThumbImports", () => {
  it("mapeia o identificador para o nome do arquivo sem extensão", () => {
    const mapa = parseThumbImports(
      'import MicroThumb from "../../assets/micro-thumb.webp";\nimport BFF from "../../assets/bff-thumb.svg";'
    );

    expect(mapa.get("MicroThumb")).toBe("micro-thumb");
    expect(mapa.get("BFF")).toBe("bff-thumb");
  });

  it("ignora import que não é imagem", () => {
    expect(parseThumbImports('import x from "./x.ts";').size).toBe(0);
  });
});

describe("unescapeLiteral", () => {
  it.each([
    ['a \\"b\\"', 'a "b"'],
    ["barra \\\\ dupla", "barra \\ dupla"],
    ["linha\\nnova", "linha\nnova"],
    ["sem escape", "sem escape"],
  ])("%s", (entrada, esperado) => {
    expect(unescapeLiteral(entrada)).toBe(esperado);
  });
});
