import { describe, expect, it } from "vitest";
import { renderArticle } from "./markdown";

describe("renderArticle", () => {
  describe("títulos", () => {
    it("gera id a partir do texto, sem acento", async () => {
      const { html, headings } = await renderArticle("## Por que não?", "pt");

      expect(headings).toEqual([{ id: "por-que-nao", text: "Por que não?", level: 2 }]);
      expect(html).toContain('<h2 id="por-que-nao" class="article-heading">');
    });

    it("dá id único a títulos repetidos", async () => {
      const { headings } = await renderArticle(
        "## Exemplo\n\n## Exemplo\n\n## Exemplo",
        "pt"
      );

      expect(headings.map((heading) => heading.id)).toEqual([
        "exemplo",
        "exemplo-2",
        "exemplo-3",
      ]);
    });

    // O <h1> da página é o título do artigo; um "#" no texto não pode virar
    // um segundo <h1>.
    it("nunca emite h1", async () => {
      const { html, headings } = await renderArticle("# Topo", "pt");

      expect(html).not.toContain("<h1");
      expect(headings[0].level).toBe(2);
    });

    it("leva só h2 e h3 para o sumário", async () => {
      const { headings } = await renderArticle("## A\n\n### B\n\n#### C", "pt");

      expect(headings.map((heading) => heading.level)).toEqual([2, 3]);
    });

    it("rotula a âncora no idioma do artigo", async () => {
      const pt = await renderArticle("## Teste", "pt");
      const en = await renderArticle("## Test", "en");

      expect(pt.html).toContain('aria-label="Link para: Teste"');
      expect(en.html).toContain('aria-label="Link to: Test"');
    });
  });

  describe("links", () => {
    it("escapa aspas no href e no title", async () => {
      const { html } = await renderArticle(
        '[x](https://exemplo.com/?q=a"b "um \\"título\\"")',
        "pt"
      );

      expect(html).not.toMatch(/href="[^"]*"b/);
      expect(html).toContain("&quot;");
    });

    it("abre externo em nova aba e avisa o leitor de tela", async () => {
      const { html } = await renderArticle("[site](https://exemplo.com)", "en");

      expect(html).toContain('target="_blank" rel="noreferrer noopener"');
      expect(html).toContain('<span class="sr-only"> (opens in new tab)</span>');
    });

    it("mantém link interno na mesma aba", async () => {
      const { html } = await renderArticle("[outro](/artigos/outro)", "pt");

      expect(html).not.toContain("target=");
      expect(html).not.toContain("sr-only");
    });
  });

  describe("blocos de código", () => {
    it("nomeia a figura pela linguagem e torna a rolagem alcançável", async () => {
      const { html } = await renderArticle("```typescript\nconst a = 1;\n```", "pt");

      expect(html).toMatch(/<figure [^>]*aria-labelledby="code-1"/);
      expect(html).toContain('<span id="code-1" class="article-code-lang">TypeScript</span>');
      expect(html).toMatch(
        /<pre class="article-code-pre" tabindex="0" role="region" aria-label="Código: TypeScript">/
      );
    });

    it("usa o rótulo genérico quando não há linguagem", async () => {
      const { html } = await renderArticle("```\nsem linguagem\n```", "en");

      expect(html).toContain('aria-label="Code"');
    });

    it("escapa o código sem destaque", async () => {
      const { html } = await renderArticle("```\n<script>x</script>\n```", "pt");

      expect(html).toContain("&lt;script&gt;");
      expect(html).not.toContain("<script>x");
    });

    it("numera os blocos de um artigo sem repetir id", async () => {
      const { html } = await renderArticle(
        "```ts\na\n```\n\n```ts\nb\n```",
        "pt"
      );

      expect(html).toContain('id="code-1"');
      expect(html).toContain('id="code-2"');
    });
  });

  describe("tempo de leitura", () => {
    it("é pelo menos um minuto", async () => {
      expect((await renderArticle("curto", "pt")).readingMinutes).toBe(1);
    });

    it("conta 200 palavras por minuto", async () => {
      const texto = Array.from({ length: 1000 }, () => "palavra").join(" ");

      expect((await renderArticle(texto, "pt")).readingMinutes).toBe(5);
    });
  });
});
