import { LuDownload } from "react-icons/lu";
import { usePDF } from "../../../hooks/usePdf/use-pdf";
import { PT_CV_PATH, EN_CV_PATH } from "../../../shared/constants";
import { useTranslation } from "react-i18next";
import { useExperienceSection } from "../../../hooks/useExperienceSection/use-experience-section";
import { Button } from "../../../components/button";
import { SectionHeader } from "../../../components/section-header";
import { Text } from "../../../components/text";
import { LayerDiagram } from "../../../components/layer-diagram";

/**
 * "Sobre mim".
 *
 * O texto era um parágrafo único de 140 palavras. Partido em três pelas
 * próprias frases (origem, presente, interesse), com a última frase — a tese
 * do trabalho — promovida a citação. Nenhuma palavra mudou.
 *
 * À esquerda, o diagrama de camadas ocupa o lugar da antiga cena 3D
 * (`LayeredStack`). No mobile ele vem depois do texto: primeiro a pessoa lê
 * quem é, depois vê o desenho.
 *
 * A seção continua registrada no experience, como `career`: nenhuma feature
 * aponta para ela agora, e o registro é barato.
 */
export const Self: React.FC = () => {
  const { t, i18n } = useTranslation("home");
  const sectionRef = useExperienceSection("self");
  const { download } = usePDF();

  const handleDownLoadCV = (): void => {
    download(i18n.language === "pt" ? PT_CV_PATH : EN_CV_PATH);
  };

  return (
    <section
      ref={sectionRef}
      className="relative isolate px-6 py-20 md:py-28"
      id="self"
    >
      <div className="mx-auto grid w-full max-w-content items-center gap-12 lg:grid-cols-2 xl:gap-20">
        <div className="order-2 lg:order-1">
          <LayerDiagram
            caption={t("self.layers.caption")}
            rail={t("self.layers.rail")}
            baseBadge={t("self.layers.solvedOnce")}
            layers={(["product", "mfe", "bff", "platform"] as const).map(
              (id) => ({
                id,
                name: t(`self.layers.items.${id}.name`),
                detail: t(`self.layers.items.${id}.detail`),
              })
            )}
          />
        </div>
        <div className="order-1 lg:order-2">
          <SectionHeader
            index="01"
            eyebrow={t("self.eyebrow")}
            title={t("self.title")}
            className="!mb-8"
          />

          <div className="flex flex-col gap-5">
            {(["start", "now", "focus"] as const).map((key) => (
              <Text
                key={key}
                as="p"
                variant="bodyText"
                color="secondary"
                className="text-body-md md:text-body-lg"
              >
                {t(`self.paragraphs.${key}`)}
              </Text>
            ))}
          </div>

          <blockquote className="mt-8 border-l-2 border-primary-500 pl-6">
            <Text
              as="p"
              variant="cardTitle"
              color="primary"
              className="text-heading-lg md:text-heading-xl"
            >
              {t("self.quote")}
            </Text>
          </blockquote>

          <div className="mt-10">
            <Button
              variant="secondary"
              icon={LuDownload}
              onClick={handleDownLoadCV}
            >
              {t("self.download")}
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};
