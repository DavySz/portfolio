import { LuDownload } from "react-icons/lu";
import { SOCIALS, yearsOfExperience } from "./constants";
import { usePDF } from "../../../hooks/usePdf/use-pdf";
import { EN_CV_PATH, PT_CV_PATH } from "../../../shared/constants";
import { Button } from "../../../components/button";
import { ContactCta } from "../../../components/contact-cta";
import { ExternalLink } from "../../../components/external-link";
import { Text } from "../../../components/text";
import { useExperienceSection } from "../../../hooks/useExperienceSection/use-experience-section";
import UserPhoto from "../../../assets/user.webp";
import UserPhotoHalf from "../../../assets/user@half.webp";
import { ResponsiveImage } from "../../../components/responsive-image";
import { ARTICLES } from "../../../content/articles";
import { useTranslation } from "react-i18next";
import { useMobile } from "../../../hooks";

/**
 * Hero.
 *
 * Rebranding: o `h1` deixa de ser o cargo inteiro em gradiente ("Senior
 * Frontend Engineer focused on architecture, platforms and frontend at
 * scale") e passa a ser uma tese curta; o cargo vira o rótulo acima dele. O
 * CTA principal agora é a conversa, e o CV vira a ação secundária — antes o
 * único botão do hero era o download.
 *
 * Continua sempre escuro, nos dois temas: o fundo é o shader do experience
 * (ou o fallback CSS), e as cores de texto aqui são as variantes "sobre
 * escuro", medidas contra o ponto mais claro do shader.
 */
export const Hero: React.FC = () => {
  const { t, i18n } = useTranslation("home");
  const { t: tc } = useTranslation("component");
  const sectionRef = useExperienceSection("hero");
  const { download } = usePDF();
  /* Retrato OU avatar, nunca os dois no DOM: uma `<img>` escondida por CSS
     com `loading="eager"` é baixada mesmo assim, e o mobile pagaria a foto
     grande sem mostrá-la. O hook casa com o `xl` da navegação. */
  const { isMobile } = useMobile();

  const handleDownLoadCV = (): void => {
    download(i18n.language === "pt" ? PT_CV_PATH : EN_CV_PATH);
  };

  const highlights = [
    {
      key: "years",
      value: t("hero.highlights.years.value", { count: yearsOfExperience() }),
      label: t("hero.highlights.years.label"),
    },
    {
      key: "articles",
      value: t("hero.highlights.articles.value", { count: ARTICLES.length }),
      label: t("hero.highlights.articles.label"),
    },
    {
      key: "layers",
      value: t("hero.highlights.layers.value"),
      label: t("hero.highlights.layers.label"),
    },
  ];

  return (
    <section
      ref={sectionRef}
      className="dark relative isolate px-6 pb-12 pt-10 md:pb-16 md:pt-16 xl:pt-20"
    >
      {/* Fallback do canvas: é o que aparece sem WebGL, no tier "off" e até o
          experience assumir. O canvas em si é global (ExperienceRoot).
          A seção não tem `overflow-hidden` de propósito: as duas camadas de
          fundo já se recortam sozinhas, e um recorte na seção cortaria o
          conteúdo no meio da queda do easter egg da gravidade. */}
      <div
        className="absolute inset-0 -z-10 overflow-hidden experience-fallback experience-fallback-hero"
        data-no-physics
        aria-hidden="true"
      />
      {/* Malha de pontos: fica com ou sem canvas, por isso fora do fallback. */}
      <div
        className="hero-grid pointer-events-none absolute inset-0 -z-10"
        data-no-physics
        aria-hidden="true"
      />

      <div className="mx-auto grid w-full max-w-content items-center gap-12 xl:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] xl:gap-16">
        <div className="flex flex-col items-start animate-fade-in-up">
          <div className="mb-8 flex items-center gap-4">
            {/* No mobile o retrato vira avatar ao lado do status, em vez de
                um bloco de 300px empurrando o título para baixo da dobra. */}
            {isMobile && (
              <ResponsiveImage
                src={UserPhoto}
                half={UserPhotoHalf}
                width={1000}
                alt=""
                sizes="64px"
                loading="eager"
                className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-1 ring-white/15"
              />
            )}
            <p className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 font-mono text-body-xs font-medium uppercase tracking-[0.12em] text-primary-100 backdrop-blur-sm">
              {/* O ponto pulsa só com movimento liberado; com reduced motion
                  o bloco global zera a animação e ele fica aceso, parado.
                  Cinco pulsos de 1 s e para: WCAG 2.2.2 pede controle de pausa
                  para movimento automático acima de 5 s. */}
              <span aria-hidden="true" className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 [animation-iteration-count:5]" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              {t("hero.status")}
            </p>
          </div>

          <Text
            as="p"
            variant="label"
            className="mb-5 text-body-xs text-primary-200 md:text-body-sm"
          >
            {t("hero.me")} — {t("hero.eyebrow")}
          </Text>

          <Text
            as="h1"
            variant="heroTitle"
            color="white"
            className="max-w-[16ch] text-display-md sm:text-display-lg md:text-display-xl xl:text-display-2xl text-balance"
          >
            {t("hero.role")}
          </Text>

          <Text
            as="p"
            variant="heroSubtitle"
            className="mt-7 max-w-[52ch] text-body-md text-primary-100/90 md:text-body-lg"
          >
            {t("hero.description")}
          </Text>

          <div className="mt-10 flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:items-center">
            <ContactCta />
            <Button
              icon={LuDownload}
              onClick={handleDownLoadCV}
              variant="onDark"
            >
              {t("hero.download")}
            </Button>
            <div className="flex items-center gap-2 sm:ml-2">
              {SOCIALS.map((social) => (
                <ExternalLink
                  href={social.href}
                  variant="onDark"
                  icon={social.icon}
                  label={tc("a11y.openProfile", { network: social.name })}
                  key={social.name}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Retrato do desktop. `figure` porque a legenda descreve a foto. */}
        {!isMobile && (
          <figure className="relative mx-auto w-full max-w-[420px] animate-fade-in-up">
            <div className="overflow-hidden rounded-[28px] ring-1 ring-white/15 shadow-2xl shadow-black/40">
              {/* Elemento LCP no desktop: eager e com prioridade alta. */}
              <ResponsiveImage
                src={UserPhoto}
                half={UserPhotoHalf}
                width={1000}
                alt={t("hero.photoAlt")}
                sizes="420px"
                priority
                className="aspect-[4/5] w-full object-cover"
              />
            </div>
            <figcaption className="absolute -bottom-5 -left-6 flex flex-col gap-0.5 rounded-2xl border border-white/15 bg-page/80 px-5 py-3.5 backdrop-blur-md">
              <span className="font-mono text-body-xs uppercase tracking-[0.12em] text-primary-200">
                {t("hero.caption.label")}
              </span>
              <span className="font-display text-body-md font-semibold text-white">
                {t("hero.caption.value")}
              </span>
            </figcaption>
          </figure>
        )}
      </div>

      {/* Destaques. `dl`: cada item é um par valor/descrição. */}
      <dl
        aria-label={t("hero.highlights.label")}
        className="mx-auto mt-16 grid w-full max-w-content grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-3 xl:mt-24"
      >
        {highlights.map((item) => (
          <div
            key={item.key}
            className="flex flex-col-reverse gap-1 bg-page/70 px-6 py-5 backdrop-blur-sm"
          >
            <dt className="text-body-sm text-primary-100/80">{item.label}</dt>
            <dd className="font-display text-heading-xl font-semibold text-white md:text-display-sm">
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
