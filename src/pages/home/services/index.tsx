import { useTranslation } from "react-i18next";
import { useExperienceSection } from "../../../hooks/useExperienceSection/use-experience-section";
import { ServiceList } from "../../../components/service-list";
import { SectionHeader } from "../../../components/section-header";
import { getServices } from "./constants";

export const Services: React.FC = () => {
  const { t } = useTranslation("home");
  const sectionRef = useExperienceSection("services");

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative isolate px-6 py-20 md:py-28"
    >
      {/* Fundo da seção. Era o fallback do `TransactionFlow` e se apagava
          quando o canvas assumia; sem a cena, é só o fundo. Continua um
          elemento à parte, e não `bg-surface` na seção, para o easter egg da
          gravidade não derrubar o fundo junto com o conteúdo. */}
      <div
        className="absolute inset-0 -z-10 bg-surface"
        data-no-physics
        aria-hidden="true"
      />
      <div className="mx-auto w-full max-w-content">
        <SectionHeader
          index="03"
          eyebrow={t("services.eyebrow")}
          title={t("services.title")}
          description={t("services.description")}
        />
        <ServiceList data={getServices(t)} />
      </div>
    </section>
  );
};
