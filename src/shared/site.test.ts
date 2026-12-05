import { describe, expect, it } from "vitest";
import { absoluteUrl, articlePath, articleUrl, SITE_ORIGIN } from "./site";

/* Toda URL absoluta do site sai daqui — canonical, og:url, sitemap, RSS. Um
   erro aqui vira URL errada em todos eles ao mesmo tempo. */
describe("absoluteUrl", () => {
  it("dá à raiz a única barra final", () => {
    expect(absoluteUrl()).toBe(`${SITE_ORIGIN}/`);
    expect(absoluteUrl("/")).toBe(`${SITE_ORIGIN}/`);
    expect(absoluteUrl("")).toBe(`${SITE_ORIGIN}/`);
  });

  it("tira a barra final dos outros caminhos", () => {
    expect(absoluteUrl("/artigos/x/")).toBe(`${SITE_ORIGIN}/artigos/x`);
    expect(absoluteUrl("/artigos/x//")).toBe(`${SITE_ORIGIN}/artigos/x`);
  });

  it("aceita caminho sem barra inicial", () => {
    expect(absoluteUrl("rss.xml")).toBe(`${SITE_ORIGIN}/rss.xml`);
  });

  it("usa o apex, sem www", () => {
    expect(absoluteUrl("/x")).toMatch(/^https:\/\/davysz\.com\//);
  });
});

describe("articleUrl", () => {
  it("é o caminho do artigo sob a origem", () => {
    expect(articlePath("micro-frontends")).toBe("/artigos/micro-frontends");
    expect(articleUrl("micro-frontends")).toBe(
      `${SITE_ORIGIN}/artigos/micro-frontends`
    );
  });
});
