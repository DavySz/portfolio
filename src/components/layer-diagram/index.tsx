import clsx from "clsx";
import type { LayerDiagramProps } from "./types";

/**
 * Diagrama das camadas do frontend, na seção "Sobre".
 *
 * Substitui a cena `LayeredStack` (placas 3D sem rótulo). A metáfora das
 * camadas continua, mas agora cada uma diz o que é: produto em cima,
 * plataforma na base — a base é a mais larga e a única na cor da marca,
 * porque é onde o problema se resolve uma vez para todas as de cima, que é a
 * tese da citação ao lado. O trilho à direita é a observabilidade, que
 * atravessa todas.
 *
 * DOM e não WebGL: é conteúdo, então precisa existir para leitor de tela,
 * para a busca da página e sem WebGL — a cena antiga deixava um vazio no
 * tier "off". É uma lista ordenada porque a ordem é a hierarquia.
 *
 * O sinal que desce o trilho é a única animação; com reduced motion o bloco
 * global zera a duração e ele fica parado no topo do trilho.
 */
const WIDTHS = ["w-[76%]", "w-[84%]", "w-[92%]", "w-full"];

export const LayerDiagram: React.FC<LayerDiagramProps> = ({
  caption,
  layers,
  baseBadge,
  rail,
}) => {
  const last = layers.length - 1;

  return (
    <figure className="w-full">
      <figcaption className="mb-6 font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
        {caption}
      </figcaption>

      <div className="flex items-stretch gap-4 sm:gap-6">
        <ol className="flex flex-1 flex-col items-center gap-3">
          {layers.map((layer, index) => {
            const isBase = index === last;

            return (
              <li
                key={layer.id}
                className={clsx(
                  "relative flex items-center gap-4 rounded-2xl border px-5 py-4 transition-colors duration-200 sm:px-6 sm:py-5",
                  WIDTHS[Math.min(index, WIDTHS.length - 1)],
                  isBase
                    ? "border-primary-500 bg-primary-500 text-white shadow-primary"
                    : "border-line bg-surface-raised hover:border-accent/50"
                )}
              >
                <span
                  aria-hidden="true"
                  className={clsx(
                    "font-mono text-body-xs font-medium tracking-[0.12em]",
                    isBase ? "text-white" : "text-ink-muted"
                  )}
                >
                  {`L${last - index + 1}`}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span
                    className={clsx(
                      "font-display text-heading-md font-semibold sm:text-heading-lg",
                      isBase ? "text-white" : "text-ink"
                    )}
                  >
                    {layer.name}
                  </span>
                  {/* branco sobre primary-500 = 5,56:1 */}
                  <span
                    className={clsx(
                      "text-body-sm",
                      isBase ? "text-white" : "text-ink-secondary"
                    )}
                  >
                    {layer.detail}
                  </span>
                </span>
                {isBase && (
                  <span className="hidden shrink-0 rounded-full bg-white/15 px-3 py-1 font-mono text-body-xs font-medium uppercase tracking-[0.08em] text-white sm:inline">
                    {baseBadge}
                  </span>
                )}
              </li>
            );
          })}
        </ol>

        {/* Trilho de observabilidade: texto de verdade, na vertical. */}
        {/* O rótulo tem o fundo da página e fica por cima da linha: o sinal
            "passa por dentro" dele em vez de riscar o texto. */}
        <div className="relative flex w-9 shrink-0 justify-center rounded-full border border-signal/30">
          <span
            aria-hidden="true"
            className="absolute inset-x-0 top-3 bottom-3 mx-auto w-px bg-signal/30"
          />
          <span aria-hidden="true" className="absolute inset-x-0 top-3 bottom-5">
            <span className="animate-rail-signal absolute left-1/2 top-0 h-2 w-2 -translate-x-1/2 rounded-full bg-signal shadow-[0_0_12px_rgb(var(--signal))]" />
          </span>
          <span className="relative z-10 my-auto rotate-180 bg-page py-3 font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-signal [writing-mode:vertical-rl]">
            {rail}
          </span>
        </div>
      </div>
    </figure>
  );
};
