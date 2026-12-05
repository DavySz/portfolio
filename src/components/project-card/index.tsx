import { useTranslation } from "react-i18next";
import { LuArrowUpRight } from "react-icons/lu";
import type { ProjectCardProps } from "./types";
import { Text } from "../text";
import { ResponsiveImage } from "../responsive-image";

/**
 * Card de case study.
 *
 * O card INTEIRO é o link, como no `ArticleCard`: o `::after` do `<a>` se
 * estica por cima de tudo, então a imagem e o texto também são área de
 * clique, e o nome acessível continua sendo só o nome do projeto.
 *
 * O `isolate` no card é o que faz isso funcionar: o `absolute inset-0` do
 * `::after` mede a partir do ancestral posicionado mais próximo, que precisa
 * ser o card e não um bloco interno.
 *
 * Rebranding: a imagem ganha moldura própria (o card é a superfície, a
 * imagem fica dentro com respiro), o título deixa de ser "Nome - descrição"
 * numa string só e a seta indica a saída para o GitHub.
 */
export const ProjectCard: React.FC<ProjectCardProps> = ({
  name,
  description,
  category,
  thumb,
  link,
}) => {
  const { t: tc } = useTranslation("component");

  return (
    <article
      className="group relative isolate flex h-full flex-col rounded-3xl border border-line bg-surface-raised p-3
                 transition-[border-color,box-shadow,transform] duration-200 ease-out
                 hover:-translate-y-1 hover:border-accent/40 hover:shadow-card-hover
                 focus-within:border-accent/40"
    >
      <div className="overflow-hidden rounded-2xl bg-surface">
        <ResponsiveImage
          src={thumb.src}
          half={thumb.half}
          width={thumb.width}
          alt=""
          sizes="(min-width: 1280px) 580px, (min-width: 768px) 50vw, 100vw"
          className="aspect-[16/10] w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </div>

      <div className="flex flex-1 items-start justify-between gap-6 px-4 pb-4 pt-6 md:px-6">
        <div className="flex flex-col gap-2">
          <Text as="p" variant="label" color="accent" className="text-body-xs">
            {category}
          </Text>
          <Text
            as="h3"
            variant="cardTitle"
            color="primary"
            className="text-heading-xl"
          >
            {/* O anel de foco vai no ::after, não no `<a>`: o nome é só um
                pedaço do card, e destacar apenas ele deixaria quem navega por
                teclado sem ver o que está prestes a abrir. */}
            <a
              href={link}
              target="_blank"
              rel="noreferrer noopener"
              className="outline-none
                         after:absolute after:inset-0 after:content-[''] after:rounded-3xl
                         focus-visible:after:ring-2 focus-visible:after:ring-focus focus-visible:after:ring-offset-2 focus-visible:after:ring-offset-page"
            >
              {name}
              {/* O aviso é texto de verdade, para SOMAR ao nome do link em vez
                  de substituí-lo. */}
              <span className="sr-only"> — {tc("a11y.opensInNewTab")}</span>
            </a>
          </Text>
          <Text
            as="p"
            variant="bodyText"
            color="secondary"
            className="text-body-md"
          >
            {description}
          </Text>
        </div>
        <span
          aria-hidden="true"
          className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink
                     transition-colors duration-200 group-hover:border-primary-500 group-hover:bg-primary-500 group-hover:text-white"
        >
          <LuArrowUpRight size={18} />
        </span>
      </div>
    </article>
  );
};
