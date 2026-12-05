export interface Layer {
  /** Chave estável, para `key`. */
  id: string;
  name: string;
  detail: string;
}

export interface LayerDiagramProps {
  /** Legenda visível do diagrama. */
  caption: string;
  /** Da camada mais alta (produto) para a base (plataforma). */
  layers: Layer[];
  /** Selo da camada de base, onde o problema é resolvido uma vez. */
  baseBadge: string;
  /** Rótulo do trilho lateral que atravessa todas as camadas. */
  rail: string;
}
