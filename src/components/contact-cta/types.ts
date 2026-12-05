export interface ContactCtaProps {
  full?: boolean;
  /** Versão mais baixa e de texto menor, para a barra do topo. Mantém 44px. */
  compact?: boolean;
  /** O menu mobile usa para se fechar ao navegar. */
  onNavigate?: () => void;
}
