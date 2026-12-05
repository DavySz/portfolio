import { useTranslation } from "react-i18next";
import { useExperienceSection } from "../../../hooks/useExperienceSection/use-experience-section";
import { CareerEntry } from "../../../components/career-entry";
import { SectionHeader } from "../../../components/section-header";
import { getCareer } from "./constants";

/**
 * A trilha de empresas, entre "Sobre mim" e "Expertise".
 *
 * `<ol>` e não `<ul>`: a ordem é a cronologia, do mais recente para o mais
 * antigo, e é informação — trocar a ordem dos itens muda o que a seção diz.
 *
 * A seção se registra no experience como as outras, mas nenhuma feature aponta
 * para `career`, então não há cena atrás dela. O registro é barato e deixa o
 * nó disponível caso uma feature passe a querer esta seção.
 */
export const Career: React.FC = () => {
  const { t } = useTranslation("home");
  const sectionRef = useExperienceSection("career");
  const entries = getCareer(t);

  return (
    <section
      ref={sectionRef}
      id="career"
      className="relative isolate px-6 py-20 md:py-28"
    >
      <div className="mx-auto w-full max-w-content">
        <SectionHeader
          index="02"
          eyebrow={t("career.eyebrow")}
          title={t("career.title")}
          description={t("career.description")}
        />

        <ol className="flex w-full flex-col">
          {entries.map((entry) => (
            <CareerEntry key={entry.company} {...entry} />
          ))}
        </ol>
      </div>
    </section>
  );
};
