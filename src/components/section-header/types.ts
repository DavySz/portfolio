export interface SectionHeaderProps {
  /** Numeração da seção, já formatada ("01"). É decoração: fica fora do nome. */
  index: string;
  /** Rótulo curto acima do título, no idioma ativo. */
  eyebrow: string;
  title: string;
  description?: string;
  /** Ação opcional alinhada ao cabeçalho no desktop (ex.: "ver todos"). */
  action?: React.ReactNode;
  className?: string;
}
