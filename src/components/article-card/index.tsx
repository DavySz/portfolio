import { FaMedium } from "react-icons/fa";
import { LuArrowRight } from "react-icons/lu";
import { useTranslation } from "react-i18next";
import { articleHref } from "../../hooks/useRoute/use-route";
import { ArticleLink } from "../article-link";
import { formatCatalogDate } from "../../shared/date";
import { Text } from "../text";
import { ResponsiveImage } from "../responsive-image";
import type { ArticleCardProps } from "./types";

/**
 * Card de artigo.
 *
 * O card inteiro é um link para a leitura no próprio site — nada de `onClick`
 * num `div`, para funcionar com teclado, com "abrir em nova aba" e com leitor
 * de tela. O link para o Medium, quando existe, é secundário e fica fora do
 * link principal, já que links aninhados não são válidos.
 */
export const ArticleCard: React.FC<ArticleCardProps> = ({
  article,
  text,
  labels,
}) => {
  const { i18n } = useTranslation();
  const { t } = useTranslation("component");

  /* Mês e ano bastam numa listagem: o dia exato só importa dentro do artigo,
     onde a data completa já aparece. O `dateTime` leva o ISO, então quem lê a
     marcação recebe a data precisa de qualquer forma. */
  const published = formatCatalogDate(article.date, i18n.language, {
    month: "short",
    year: "numeric",
  });

  return (
    <div
      className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-surface-raised
                 transition-[border-color,box-shadow,transform] duration-200 ease-out
                 hover:-translate-y-1 hover:border-accent/40 hover:shadow-card-hover
                 focus-within:border-accent/40"
    >
      {article.thumb ? (
        <ResponsiveImage
          src={article.thumb.src}
          half={article.thumb.half}
          width={article.thumb.width}
          alt=""
          sizes="(min-width: 1280px) 400px, (min-width: 768px) 50vw, 100vw"
          className="aspect-[16/9] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      ) : (
        /* Sem thumb: uma capa tipográfica na paleta da marca, em vez de um
           espaço vazio ou de uma imagem genérica. */
        <div
          aria-hidden="true"
          className="dark relative flex aspect-[16/9] w-full items-end overflow-hidden bg-surface p-6"
        >
          {/* Mesma malha de pontos do hero, para a capa sem imagem parecer
              parte do sistema e não um bloco de cor. */}
          <span className="hero-grid absolute inset-0" />
          <span className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-primary-500/40 blur-3xl" />
          <span className="relative font-display text-heading-xl font-semibold text-white">
            {text.tag}
          </span>
        </div>
      )}

      <div className="flex flex-1 flex-col gap-3 p-6">
        {/* Com thumb, a tag precisa aparecer aqui. Sem thumb, a capa
            tipográfica acima já é a tag — repetir empilhava a mesma palavra
            duas vezes. */}
        <p className="flex flex-wrap items-center gap-x-2 font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-accent">
          {article.thumb && <span>{text.tag}</span>}
          {article.thumb && <span aria-hidden="true">·</span>}
          <time dateTime={article.date} className="text-ink-muted">
            {published}
          </time>
        </p>

        <Text
          as="h3"
          variant="cardTitle"
          color="primary"
          className="text-heading-lg transition-colors duration-200 group-hover:text-accent-strong"
        >
          {/* O link cobre o card inteiro, mas o nome acessível é só o título */}
          <ArticleLink
            href={articleHref(article.slug)}
            className="after:absolute after:inset-0 after:content-['']
                       focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page"
          >
            {text.title}
          </ArticleLink>
        </Text>

        <Text
          as="p"
          variant="cardDescription"
          color="muted"
          className="flex-1 text-body-sm"
        >
          {text.excerpt}
        </Text>

        <div className="flex items-center justify-between gap-4 pt-1">
          <span className="inline-flex items-center gap-1.5 font-sans text-body-sm font-semibold text-accent">
            {labels.read}
            <LuArrowRight
              aria-hidden="true"
              className="transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </span>

          {article.mediumUrl && (
            /* z-10 para ficar acima do ::after que cobre o card */
            <a
              href={article.mediumUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="relative z-10 inline-flex min-h-[44px] items-center gap-1.5 font-sans text-body-sm text-ink-muted
                         transition-colors duration-200 hover:text-accent-strong
                         focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page"
            >
              <FaMedium aria-hidden="true" />
              {labels.onMedium}
              {/* Mesmo aviso dos outros links externos do site. */}
              <span className="sr-only"> ({t("a11y.opensInNewTab")})</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
