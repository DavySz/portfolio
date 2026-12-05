import clsx from "clsx";
import { Text } from "../text";
import type { SectionHeaderProps } from "./types";

/**
 * Cabeçalho único das seções da home.
 *
 * Antes cada seção repetia o mesmo par `Text` h2 + descrição centralizados,
 * com o título em gradiente roxo. O rebranding troca isso por um cabeçalho
 * editorial alinhado à esquerda: numeração em monoespaçado, título em Space
 * Grotesk e descrição com medida de leitura limitada. Um componente só para o
 * ritmo não divergir de seção para seção.
 *
 * A numeração é `aria-hidden`: "zero um" lido antes de cada título é ruído,
 * e a ordem das seções já é a ordem do documento.
 */
export const SectionHeader: React.FC<SectionHeaderProps> = ({
  index,
  eyebrow,
  title,
  description,
  action,
  className,
}) => (
  <header
    className={clsx(
      "mb-12 flex w-full flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between",
      className
    )}
  >
    <div className="max-w-section">
      <Text
        as="p"
        variant="label"
        color="accent"
        className="mb-5 flex items-center gap-3 text-body-xs"
      >
        <span aria-hidden="true">{index}</span>
        <span aria-hidden="true" className="h-px w-8 bg-accent/40" />
        <span>{eyebrow}</span>
      </Text>
      <Text
        as="h2"
        variant="sectionTitle"
        color="primary"
        className="text-display-sm md:text-display-lg"
      >
        {title}
      </Text>
      {description && (
        <Text
          as="p"
          variant="sectionDescription"
          color="secondary"
          className="mt-5 text-body-md md:text-body-lg"
        >
          {description}
        </Text>
      )}
    </div>
    {action && <div className="shrink-0">{action}</div>}
  </header>
);
