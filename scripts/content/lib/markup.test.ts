import { describe, expect, it } from "vitest";
import {
  escapeAttr,
  escapeXml,
  imagePreloadTag,
  indexAssets,
  languagePreloadScript,
  setCanonical,
  setMeta,
  setTitle,
  stripInjected,
} from "./markup.js";

const HTML = `<html>
  <head>
    <title>Antigo</title>
    <meta name="description" content="antiga" />
    <link rel="canonical" href="https://davysz.com" />
  </head>
</html>`;

describe("escape", () => {
  it("escapa o que fecharia um atributo", () => {
    expect(escapeAttr('a & "b" <c>')).toBe("a &amp; &quot;b&quot; &lt;c&gt;");
  });

  it("escapa apóstrofo no XML", () => {
    expect(escapeXml("d'água")).toBe("d&apos;água");
  });
});

describe("setMeta", () => {
  it("troca a meta que já existe, sem duplicar", () => {
    const html = setMeta(HTML, "name", "description", "nova");

    expect(html.match(/name="description"/g)).toHaveLength(1);
    expect(html).toContain('<meta name="description" content="nova" />');
  });

  it("acrescenta a meta que não existe", () => {
    const html = setMeta(HTML, "property", "og:url", "https://davysz.com/");

    expect(html).toContain('<meta property="og:url" content="https://davysz.com/" />\n  </head>');
  });

  // `String.replace` com string interpreta `$&`, `$1`…: um resumo com cifrão
  // seria reescrito.
  it("não interpreta cifrão no conteúdo", () => {
    expect(setMeta(HTML, "name", "description", "R$& 10")).toContain(
      'content="R$&amp; 10"'
    );
  });

  it("escapa o conteúdo", () => {
    expect(setMeta(HTML, "name", "description", 'a "b"')).toContain(
      'content="a &quot;b&quot;"'
    );
  });
});

describe("setTitle e setCanonical", () => {
  it("troca o título", () => {
    expect(setTitle(HTML, "Novo & bom")).toContain("<title>Novo &amp; bom</title>");
  });

  it("troca o canonical existente", () => {
    const html = setCanonical(HTML, "https://davysz.com/artigos/x");

    expect(html.match(/rel="canonical"/g)).toHaveLength(1);
    expect(html).toContain('href="https://davysz.com/artigos/x"');
  });

  it("acrescenta o canonical quando falta", () => {
    const html = setCanonical("<head>\n  </head>", "https://davysz.com/");

    expect(html).toContain('<link rel="canonical" href="https://davysz.com/" />');
  });
});

describe("indexAssets", () => {
  it("tira o hash e prefixa o caminho servido", () => {
    const indice = indexAssets(["micro-thumb.W0WowYVi.webp", "bff-thumb.Ab12.svg"]);

    expect(indice.get("micro-thumb")).toBe("/assets/micro-thumb.W0WowYVi.webp");
    expect(indice.get("bff-thumb")).toBe("/assets/bff-thumb.Ab12.svg");
  });

  it("não confunde a versão @half com a cheia", () => {
    const indice = indexAssets(["user@half.x1.webp", "user.y2.webp"]);

    expect(indice.get("user")).toBe("/assets/user.y2.webp");
    expect(indice.get("user@half")).toBe("/assets/user@half.x1.webp");
  });
});

describe("imagePreloadTag", () => {
  it("espelha srcset, sizes e media do <img>", () => {
    const tag = imagePreloadTag({
      srcset: "/a.webp 500w, /b.webp 1000w",
      sizes: "420px",
      media: "(min-width: 1280px)",
    });

    expect(tag).toBe(
      '<link rel="preload" as="image" data-prerender imagesrcset="/a.webp 500w, /b.webp 1000w" imagesizes="420px" media="(min-width: 1280px)" fetchpriority="high" />'
    );
  });
});

describe("languagePreloadScript", () => {
  const script = languagePreloadScript({
    storageKey: "davysz:language",
    language: "pt",
    hrefs: ["/chunks/pt.a.js", "/chunks/pt.b.js"],
  });

  /** Executa o script com um navegador falso e devolve os hrefs pré-carregados. */
  const rodar = (salvo: string | null, idioma: string): string[] => {
    const links: Array<{ rel: string; href: string }> = [];
    const corpo = /<script data-prerender>([\s\S]*)<\/script>/.exec(script)?.[1];
    new Function("localStorage", "navigator", "document", corpo ?? "")(
      { getItem: () => salvo },
      { language: idioma },
      {
        createElement: () => ({ rel: "", href: "" }),
        head: { appendChild: (link: { rel: string; href: string }) => links.push(link) },
      }
    );
    return links.filter((link) => link.rel === "modulepreload").map((link) => link.href);
  };

  it("pré-carrega para navegador em português sem escolha salva", () => {
    expect(rodar(null, "pt-BR")).toEqual(["/chunks/pt.a.js", "/chunks/pt.b.js"]);
  });

  it("não pré-carrega para navegador em inglês", () => {
    expect(rodar(null, "en-US")).toEqual([]);
  });

  it("a escolha salva vence o navegador", () => {
    expect(rodar("en", "pt-BR")).toEqual([]);
    expect(rodar("pt", "en-US")).toHaveLength(2);
  });

  it("ignora valor salvo desconhecido", () => {
    expect(rodar("fr", "pt-PT")).toHaveLength(2);
  });
});

describe("stripInjected", () => {
  it("remove o que o pré-render acrescentou e mantém o resto", () => {
    const original = "<head>\n    <title>x</title>\n  </head>";
    const injetado = original.replace(
      "  </head>",
      `    ${imagePreloadTag({ srcset: "/a 1w", sizes: "1px" })}\n    <script data-prerender>1</script>\n  </head>`
    );

    expect(stripInjected(injetado)).toBe(original);
  });
});
