import { Text } from "../text";
import type { CaseStudyProps } from "./types";

/**
 * Um case de trabalho: contexto, papel, problema, abordagem e resultado.
 *
 * Sem print e sem gráfico de propósito: o trabalho é de empregador, e o
 * `CLAUDE.md` proíbe tela, métrica e nome de sistema interno. O que sobra é o
 * que interessa a quem contrata, que é como o problema foi pensado. Por isso a
 * coluna da direita é uma `<dl>`: são pares rótulo → texto, e o leitor de tela
 * anuncia assim.
 *
 * Em telas largas a coluna da esquerda fica `sticky`: o texto da direita é
 * longo, e o título do case continua à vista enquanto se lê.
 */
export const CaseStudy: React.FC<CaseStudyProps> = ({
  index,
  context,
  title,
  role,
  roleLabel,
  sections,
  stack,
  stackLabel,
  highlight,
}) => (
  <article className="grid gap-10 rounded-3xl border border-line bg-surface-raised p-7 md:p-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
    <div className="lg:sticky lg:top-28 lg:self-start">
      <Text
        as="p"
        variant="label"
        color="muted"
        className="flex items-center gap-3 text-body-xs"
      >
        <span aria-hidden="true" className="text-accent">
          {index}
        </span>
        <span>{context}</span>
      </Text>
      {/* `h3` porque o `h2` é o título da seção. */}
      <h3 className="mt-5 text-balance font-display text-heading-xl font-semibold text-ink md:text-display-sm">
        {title}
      </h3>

      <p className="mt-6 font-sans text-body-sm text-ink-secondary">
        <span className="mb-1 block font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
          {roleLabel}
        </span>
        {role}
      </p>

      {highlight && (
        <p className="mt-8 border-l-2 border-primary-500 pl-5">
          <span className="block font-display text-display-md font-semibold leading-none text-accent">
            {highlight.value}
          </span>
          <span className="mt-2 block font-sans text-body-sm text-ink-secondary">
            {highlight.label}
          </span>
        </p>
      )}
    </div>

    <div>
      <dl className="flex flex-col gap-8">
        {sections.map((section) => (
          <div key={section.label}>
            <dt className="mb-2 font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-accent">
              {section.label}
            </dt>
            <dd className="font-sans text-body-md leading-relaxed text-ink-secondary">
              {section.text}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-10 border-t border-line pt-6">
        <p className="mb-3 font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-ink-muted">
          {stackLabel}
        </p>
        <ul className="flex flex-wrap gap-2">
          {stack.map((item) => (
            <li
              key={item}
              className="rounded-full border border-line bg-page px-3 py-1 font-sans text-body-xs text-ink-secondary"
            >
              {item}
            </li>
          ))}
        </ul>
      </div>
    </div>
  </article>
);
