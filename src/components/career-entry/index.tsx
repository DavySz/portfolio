import clsx from "clsx";
import type { CareerEntryProps } from "./types";
import { Text } from "../text";

/**
 * Um nó da trilha de carreira, com os detalhes atrás de um disclosure.
 *
 * O disclosure é `<details>`/`<summary>` nativo, não um botão com estado no
 * React. É o elemento que existe exatamente para isto: o teclado já abre e
 * fecha, o leitor de tela já anuncia o estado e o nome, e o conteúdo fechado
 * continua no DOM — quem usa a busca da página (Ctrl+F) encontra o texto e o
 * navegador abre o bloco. Um `aria-expanded` na mão daria o mesmo resultado
 * com mais código e mais chance de divergir.
 *
 * Rebranding: no desktop o período e o cargo ficam numa coluna própria à
 * esquerda, como num currículo editorial, e o trilho corre entre as duas
 * colunas. No mobile tudo empilha e o trilho fica na borda.
 *
 * `aria-hidden` no marcador porque ele é decoração: a ordem da lista já é a
 * ordem cronológica, e o período está escrito em cada item.
 */
export const CareerEntry: React.FC<CareerEntryProps> = ({
  company,
  role,
  period,
  summary,
  groups,
  stackLabel,
  stack,
  moreLabel,
  currentLabel,
  isCurrent = false,
  hasNext = true,
}) => {
  return (
    <li className="relative grid grid-cols-[12px_minmax(0,1fr)] gap-x-5 md:grid-cols-[220px_12px_minmax(0,1fr)] md:gap-x-10">
      {/* Coluna de metadados, só no desktop. No mobile o mesmo texto aparece
          abaixo do nome da empresa. */}
      <div className="hidden pt-1 md:block">
        <Text as="p" variant="label" color="muted" className="text-body-xs">
          {period}
        </Text>
        {isCurrent && (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-signal/30 bg-signal/10 px-2.5 py-1 font-mono text-body-xs font-medium uppercase tracking-[0.08em] text-signal">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-signal" />
            {currentLabel}
          </span>
        )}
      </div>

      {/* Coluna da trilha. */}
      <div aria-hidden="true" className="relative flex justify-center pt-2">
        <span
          className={clsx(
            "relative z-10 h-3 w-3 rounded-full ring-4 ring-page",
            isCurrent ? "bg-primary-500" : "border-2 border-primary-400 bg-page"
          )}
        />
        {hasNext && (
          <span className="absolute left-1/2 top-2 h-full w-px -translate-x-1/2 bg-line" />
        )}
      </div>

      <div className={clsx("min-w-0", hasNext && "pb-12 md:pb-16")}>
        <div className="md:hidden">
          <Text as="p" variant="label" color="muted" className="mb-2 text-body-xs">
            {period}
            {isCurrent && (
              <span className="text-signal"> · {currentLabel}</span>
            )}
          </Text>
        </div>
        <Text
          as="h3"
          variant="cardTitle"
          color="primary"
          className="text-heading-xl md:text-display-sm"
        >
          {company}
        </Text>

        <Text
          as="p"
          variant="bodyText"
          color="accent"
          className="mt-1 text-body-sm font-semibold md:text-body-md"
        >
          {role}
        </Text>

        <Text
          as="p"
          variant="bodyText"
          color="secondary"
          className="mt-4 max-w-[68ch] text-body-md"
        >
          {summary}
        </Text>

        <details className="group mt-5">
          {/* `list-none` mais a regra do marker do WebKit: o triângulo padrão
              apareceria ao lado do chevron, dois indicadores para um estado. */}
          <summary
            className="inline-flex min-h-[44px] cursor-pointer list-none items-center gap-2 rounded-full border border-line bg-surface-raised px-4
                       font-sans text-body-sm font-semibold text-ink
                       transition-colors duration-200 ease-out
                       hover:border-accent/60
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page
                       [&::-webkit-details-marker]:hidden"
          >
            {moreLabel}
            {/* O ícone gira com o estado do `<details>`; o bloco global de
                prefers-reduced-motion zera a transição. */}
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              className="h-4 w-4 text-accent transition-transform duration-200 ease-out group-open:rotate-180"
            >
              <path
                d="M5 7.5 10 12.5 15 7.5"
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </summary>

          <div className="mt-5 grid gap-6 rounded-2xl border border-line bg-surface-raised p-6 md:p-8">
            {groups.map((group) => (
              <div key={group.label}>
                {/* `h4` porque o `h3` é o nome da empresa, que é o `h2` da
                    seção partido em itens. */}
                <Text
                  as="h4"
                  variant="label"
                  color="muted"
                  className="mb-3 text-body-xs"
                >
                  {group.label}
                </Text>
                <ul className="flex flex-col gap-2">
                  {group.items.map((item) => (
                    <li
                      key={item}
                      className="relative pl-5 font-sans text-body-sm leading-relaxed text-ink-secondary
                                 before:absolute before:left-0 before:top-[0.65em] before:h-1.5 before:w-1.5
                                 before:rounded-sm before:bg-primary-400 before:content-['']"
                    >
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <Text
                as="h4"
                variant="label"
                color="muted"
                className="mb-3 text-body-xs"
              >
                {stackLabel}
              </Text>
              <Text
                as="p"
                variant="bodyText"
                color="secondary"
                className="font-mono text-body-sm"
              >
                {stack}
              </Text>
            </div>
          </div>
        </details>
      </div>
    </li>
  );
};
