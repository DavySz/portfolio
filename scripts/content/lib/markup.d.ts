export function escapeAttr(value: unknown): string;
export function escapeXml(value: unknown): string;
export function appendToHead(html: string, snippet: string): string;
export function setMeta(
  html: string,
  attr: "name" | "property",
  name: string,
  content: string
): string;
export function setTitle(html: string, title: string): string;
export function setCanonical(html: string, href: string): string;
export function indexAssets(files: string[]): Map<string, string>;
export function imagePreloadTag(options: {
  srcset: string;
  sizes: string;
  media?: string;
}): string;
export function languagePreloadScript(options: {
  storageKey: string;
  language: string;
  hrefs: string[];
}): string;
export function stripInjected(html: string): string;
