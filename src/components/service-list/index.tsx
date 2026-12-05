import clsx from "clsx";
import type { ServiceListProps } from "./types";

/**
 * Os quatro itens de expertise, em grade "bento".
 *
 * Continua uma lista só, com o mesmo DOM em qualquer largura — a mesma
 * decisão que substituiu o par `ServiceTable` + `ServiceCards` (uma `<table>`
 * sem cabeçalho fazia o leitor de tela procurar relações de linha e coluna
 * que não existiam).
 *
 * Rebranding: as faixas de largura total viraram cards. Em `lg` a grade tem
 * cinco colunas e os cards alternam 3+2 / 2+3, o que quebra a monotonia de
 * quatro blocos iguais sem mudar a ordem de leitura. O primeiro é o destaque,
 * na cor da marca.
 *
 * Sem cursor-pointer e sem realce de texto: o item não é clicável, então o
 * único retorno de hover é a borda.
 */
const SPANS = ["lg:col-span-3", "lg:col-span-2", "lg:col-span-2", "lg:col-span-3"];

export const ServiceList: React.FC<ServiceListProps> = ({ data }) => {
  return (
    <ul className="grid w-full gap-4 md:grid-cols-2 lg:grid-cols-5">
      {data.map(({ description, isHighlighted, title, icon: Icon }, index) => (
        <li
          key={title}
          className={clsx(
            "flex flex-col rounded-3xl border p-7 md:p-9 transition-colors duration-200 ease-out",
            SPANS[index % SPANS.length],
            isHighlighted
              ? "border-primary-500 bg-primary-500 text-white"
              : "border-line bg-surface-raised hover:border-accent/50"
          )}
        >
          <div className="mb-10 flex items-center justify-between md:mb-14">
            <span
              aria-hidden="true"
              className={clsx(
                "flex h-12 w-12 items-center justify-center rounded-2xl",
                isHighlighted ? "bg-white/15 text-white" : "bg-accent/10 text-accent"
              )}
            >
              <Icon size={22} />
            </span>
            <span
              aria-hidden="true"
              className={clsx(
                "font-mono text-body-xs font-medium tracking-[0.12em]",
                isHighlighted ? "text-white" : "text-ink-muted"
              )}
            >
              {String(index + 1).padStart(2, "0")}
            </span>
          </div>
          {/* `h3` porque o `h2` é o título da seção. */}
          <h3
            className={clsx(
              "font-display text-heading-xl font-semibold md:text-display-sm",
              isHighlighted ? "text-white" : "text-ink"
            )}
          >
            {title}
          </h3>
          {/* branco sobre primary-500 = 5,56:1 */}
          <p
            className={clsx(
              "mt-4 font-sans text-body-md leading-relaxed",
              isHighlighted ? "text-white" : "text-ink-secondary"
            )}
          >
            {description}
          </p>
        </li>
      ))}
    </ul>
  );
};
