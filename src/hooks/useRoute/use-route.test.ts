import { describe, expect, it } from "vitest";
import {
  isAppRoute,
  isHomePath,
  articleHref,
  isPlainLeftClick,
  legacyHashToPath,
  parseRoute,
  safeDecode,
  sectionHref,
} from "./use-route";

describe("parseRoute", () => {
  it("lê o slug de um caminho de artigo", () => {
    expect(parseRoute("/artigos/micro-frontends")).toEqual({
      slug: "micro-frontends",
      heading: null,
    });
  });

  it("lê a âncora de seção do fragmento", () => {
    expect(parseRoute("/artigos/micro-frontends", "#por-que")).toEqual({
      slug: "micro-frontends",
      heading: "por-que",
    });
  });

  it("tolera barra final", () => {
    expect(parseRoute("/artigos/micro-frontends/").slug).toBe(
      "micro-frontends"
    );
  });

  it("devolve slug nulo na home", () => {
    expect(parseRoute("/")).toEqual({ slug: null, heading: null });
  });

  it("não confunde âncora de seção da home com artigo", () => {
    expect(parseRoute("/", "#skills")).toEqual({ slug: null, heading: null });
  });

  it("devolve slug nulo em caminho que não é de artigo", () => {
    expect(parseRoute("/sobre").slug).toBeNull();
    expect(parseRoute("/artigosx/foo").slug).toBeNull();
  });

  it("devolve slug nulo no índice sem slug", () => {
    expect(parseRoute("/artigos").slug).toBeNull();
    expect(parseRoute("/artigos/").slug).toBeNull();
  });

  /* Slug inexistente é rota válida: quem decide que não existe é o catálogo,
     não o parser. O leitor cai no estado "artigo não encontrado". */
  it("aceita um slug que não existe no catálogo", () => {
    expect(parseRoute("/artigos/nao-existe").slug).toBe("nao-existe");
  });

  /* Um slug é um segmento só. Antes `/artigos/a/b` devolvia `"a/b"`, e o
     `isAppRoute` interceptava um caminho que é do servidor. */
  it("devolve slug nulo para caminho aninhado", () => {
    expect(parseRoute("/artigos/a/b")).toEqual({ slug: null, heading: null });
    expect(parseRoute("/artigos/micro-frontends/extra/")).toEqual({
      slug: null,
      heading: null,
    });
  });

  // A rota é lida no boot: um URIError aqui deixava a tela em branco.
  it("não lança com escape malformado no caminho", () => {
    expect(() => parseRoute("/artigos/100%")).not.toThrow();
    expect(parseRoute("/artigos/100%").slug).toBeNull();
  });

  it("descarta a âncora malformada e mantém o artigo", () => {
    expect(parseRoute("/artigos/micro-frontends", "#%E0%A4%A")).toEqual({
      slug: "micro-frontends",
      heading: null,
    });
  });

  it("decodifica caractere escapado", () => {
    expect(parseRoute("/artigos/efeito-enem%2Dno-codigo").slug).toBe(
      "efeito-enem-no-codigo"
    );
  });
});

describe("legacyHashToPath", () => {
  it("converte um link antigo de artigo", () => {
    expect(legacyHashToPath("#/artigos/micro-frontends")).toBe(
      "/artigos/micro-frontends"
    );
  });

  it("preserva a seção do artigo no fragmento novo", () => {
    expect(legacyHashToPath("#/artigos/micro-frontends/por-que")).toBe(
      "/artigos/micro-frontends#por-que"
    );
  });

  /* O caso que não pode dar errado: âncora de seção da home é link legítimo
     e continua sendo. Converter isso mandaria /#skills para /artigos/skills. */
  it("NÃO converte âncora de seção da home", () => {
    expect(legacyHashToPath("#skills")).toBeNull();
    expect(legacyHashToPath("#contact")).toBeNull();
    expect(legacyHashToPath("#main-content")).toBeNull();
  });

  it("devolve nulo para hash vazio", () => {
    expect(legacyHashToPath("")).toBeNull();
    expect(legacyHashToPath("#")).toBeNull();
  });

  it("devolve nulo para o prefixo sem slug", () => {
    expect(legacyHashToPath("#/artigos/")).toBeNull();
  });

  it("não lança com escape malformado", () => {
    expect(legacyHashToPath("#/artigos/%E0%A4%A")).toBeNull();
  });
});

describe("safeDecode", () => {
  it("decodifica o que é válido", () => {
    expect(safeDecode("a%20b")).toBe("a b");
  });

  it("devolve nulo em vez de lançar", () => {
    expect(safeDecode("%")).toBeNull();
    expect(safeDecode("%E0%A4%A")).toBeNull();
  });
});

describe("articleHref", () => {
  it("aponta para o artigo", () => {
    expect(articleHref("micro-frontends")).toBe("/artigos/micro-frontends");
  });

  it("leva a seção no fragmento", () => {
    expect(articleHref("micro-frontends", "por-que")).toBe(
      "/artigos/micro-frontends#por-que"
    );
  });
});

describe("isPlainLeftClick", () => {
  const clique = (extra: Partial<MouseEvent> = {}) =>
    ({
      button: 0,
      metaKey: false,
      ctrlKey: false,
      shiftKey: false,
      altKey: false,
      defaultPrevented: false,
      ...extra,
    }) as MouseEvent;

  it("aceita o clique primário sem modificador", () => {
    expect(isPlainLeftClick(clique())).toBe(true);
  });

  // Cada um destes é do navegador: nova aba, nova janela, download.
  it.each([
    ["botão do meio", { button: 1 }],
    ["Ctrl", { ctrlKey: true }],
    ["Cmd", { metaKey: true }],
    ["Shift", { shiftKey: true }],
    ["Alt", { altKey: true }],
    ["já tratado", { defaultPrevented: true }],
  ])("recusa %s", (_, extra) => {
    expect(isPlainLeftClick(clique(extra))).toBe(false);
  });
});

describe("sectionHref", () => {
  /* O caso que motivou a função: o menu é servido dentro dos artigos, e um
     `#contact` puro ali apontava para uma seção daquele texto — que não
     existe. Com a raiz escrita, o destino é a home de qualquer rota. */
  it("escreve a raiz junto com o fragmento", () => {
    expect(sectionHref("contact")).toBe("/#contact");
    expect(sectionHref("self")).toBe("/#self");
  });
});

describe("isHomePath", () => {
  it("reconhece a home, com e sem barra final", () => {
    expect(isHomePath("/")).toBe(true);
    expect(isHomePath("//")).toBe(true);
  });

  it("não confunde artigo com home", () => {
    expect(isHomePath("/artigos/micro-frontends")).toBe(false);
  });
});

describe("isAppRoute", () => {
  it("aceita a home e as rotas de artigo", () => {
    expect(isAppRoute("/")).toBe(true);
    expect(isAppRoute("/artigos/micro-frontends")).toBe(true);
  });

  /* Interceptar estes cliques trocaria um download ou uma 404 de verdade por
     uma tela de "artigo não encontrado" servida com status 200. */
  it("recusa o que é do servidor", () => {
    expect(isAppRoute("/pdfs/curriculo.pdf")).toBe(false);
    expect(isAppRoute("/rss.xml")).toBe(false);
    expect(isAppRoute("/artigos")).toBe(false);
    expect(isAppRoute("/artigos/a/b")).toBe(false);
  });
});
