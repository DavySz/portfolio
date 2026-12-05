export interface CatalogTranslation {
  title?: string;
  excerpt?: string;
  tag?: string;
}

export interface CatalogEntry {
  slug?: string;
  date?: string;
  thumb?: string;
  bodies: string;
  en: CatalogTranslation;
  pt: CatalogTranslation;
}

export function unescapeLiteral(value: string): string;
export function parseCatalog(source: string): CatalogEntry[];
export function parseThumbImports(source: string): Map<string, string>;
