export interface PageTemplateProps {
  children: React.ReactNode;
  /** Rodapé da página, renderizado fora do `<main>` (landmark `contentinfo`). */
  footer?: React.ReactNode;
}
