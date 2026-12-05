import { useTranslation } from "react-i18next";
import { CaseStudy } from "../../../components/case-study";
import { SectionHeader } from "../../../components/section-header";
import { getCases } from "./constants";

/**
 * Trabalho selecionado: logo depois de "Expertise", como a prova do que ela
 * afirma. Os projetos pessoais seguem numa seção própria, mais abaixo.
 */
export const Work: React.FC = () => {
  const { t } = useTranslation("home");

  return (
    <section id="work" className="px-6 py-20 md:py-28">
      <div className="mx-auto w-full max-w-content">
        <SectionHeader
          index="04"
          eyebrow={t("work.eyebrow")}
          title={t("work.title")}
          description={t("work.description")}
        />
        <ol className="flex flex-col gap-6">
          {getCases(t).map((item) => (
            <li key={item.index}>
              <CaseStudy {...item} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};
