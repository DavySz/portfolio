import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuArrowUpRight,
  LuCheck,
  LuCopy,
  LuDownload,
  LuMail,
  LuPhone,
} from "react-icons/lu";
import { FaLinkedin } from "react-icons/fa";
import { Text } from "../../../components/text";
import { usePDF } from "../../../hooks/usePdf/use-pdf";
import {
  CONTACTS,
  CONTACT_SECTION_ID,
  EN_CV_PATH,
  PT_CV_PATH,
} from "../../../shared/constants";

/** Quanto tempo o resultado de copiar fica visível, em ms. */
const FEEDBACK_DURATION = 2000;

type CopyState = "idle" | "copied" | "failed";

/** Linha de canal: ícone, rótulo em monoespaçado e o valor. */
const ROW_CLASSES =
  "group flex min-h-[64px] items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] px-5 py-4 text-white transition-colors duration-200 hover:border-white/25 hover:bg-white/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-footer";

const ICON_CLASSES =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-primary-200";

/**
 * Bloco de contato, no fim da home.
 *
 * A página existe para gerar contato e não tinha destino: o CTA levava para o
 * LinkedIn antes de a pessoa ter visto qualquer coisa, e quem chegava
 * convencido no fim encontrava e-mail e telefone como texto para copiar à mão.
 * Aqui os três caminhos ficam juntos, e dois deles não exigem sair do site.
 *
 * Rebranding: vira o fechamento da página, um painel escuro de largura cheia
 * com o título grande à esquerda e os canais à direita. O painel usa a classe
 * `dark` para os tokens resolverem para os valores escuros mesmo no tema
 * claro — o mesmo truque do hero, que é escuro nos dois temas.
 */
export const Contact: React.FC = () => {
  const { t } = useTranslation("home");
  const { t: tc, i18n } = useTranslation("component");
  const { download } = usePDF();
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timer = useRef(0);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copyEmail = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(CONTACTS.GMAIL);
      setCopyState("copied");
    } catch {
      // Sem permissão de área de transferência, ou navegador sem a API: o
      // link `mailto:` ao lado continua sendo o caminho que sempre funciona.
      setCopyState("failed");
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(
      () => setCopyState("idle"),
      FEEDBACK_DURATION
    );
  }, []);

  const handleDownLoadCV = (): void => {
    download(i18n.language === "pt" ? PT_CV_PATH : EN_CV_PATH);
  };

  return (
    <section id={CONTACT_SECTION_ID} className="px-4 py-12 sm:px-6 md:py-20">
      <div className="dark relative isolate mx-auto w-full max-w-content rounded-[32px] bg-footer px-6 py-14 sm:px-10 md:px-14 md:py-20">
        {/* Brilho da marca e malha de pontos: os mesmos elementos do hero,
            para a página abrir e fechar no mesmo tom. O recorte fica neste
            invólucro, não no painel: com `overflow-hidden` no painel, o
            easter egg da gravidade derrubava o conteúdo e o painel o cortava
            no meio da queda. */}
        <div
          aria-hidden="true"
          data-no-physics
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[32px]"
        >
          <div className="absolute -right-32 -top-32 h-[420px] w-[420px] rounded-full bg-primary-500/30 blur-[120px]" />
          <div className="hero-grid absolute inset-0" />
        </div>

        <div className="grid gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <div>
            <Text
              as="p"
              variant="label"
              className="mb-5 flex items-center gap-3 text-body-xs text-primary-200"
            >
              <span aria-hidden="true">08</span>
              <span aria-hidden="true" className="h-px w-8 bg-primary-200/40" />
              <span>{t("contact.eyebrow")}</span>
            </Text>
            <Text
              as="h2"
              variant="sectionTitle"
              color="white"
              className="max-w-[12ch] text-display-md md:text-display-xl text-balance"
            >
              {t("contact.title")}
            </Text>
            <Text
              as="p"
              variant="sectionDescription"
              className="mt-6 max-w-[48ch] text-body-md text-primary-100/90 md:text-body-lg"
            >
              {t("contact.description")}
            </Text>
          </div>

          <ul className="flex flex-col gap-3 self-end">
            <li className="flex flex-col gap-2 sm:flex-row">
              <a
                href={`mailto:${CONTACTS.GMAIL}`}
                className={`${ROW_CLASSES} min-w-0 flex-1`}
              >
                <span className={ICON_CLASSES} aria-hidden="true">
                  <LuMail size={18} />
                </span>
                <span className="flex min-w-0 flex-col">
                  <span className="font-mono text-body-xs uppercase tracking-[0.12em] text-primary-200">
                    {t("contact.emailLabel")}
                  </span>
                  <span className="break-all text-body-md font-medium">
                    {CONTACTS.GMAIL}
                  </span>
                </span>
              </a>
              {/* Botão separado do link: copiar e escrever são ações
                  diferentes, e uma não pode roubar o clique da outra. */}
              <button
                type="button"
                onClick={copyEmail}
                className="flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-2xl bg-primary-500 px-5 font-sans text-body-sm font-semibold text-white transition-colors duration-200 hover:bg-primary-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-footer"
              >
                {copyState === "copied" ? (
                  <LuCheck size={16} aria-hidden="true" />
                ) : (
                  <LuCopy size={16} aria-hidden="true" />
                )}
                {t(`contact.${copyState === "idle" ? "copy" : copyState}`)}
              </button>
            </li>

            <li>
              <a
                href={CONTACTS.LINKEDIN}
                target="_blank"
                rel="noopener noreferrer"
                className={ROW_CLASSES}
              >
                <span className={ICON_CLASSES} aria-hidden="true">
                  <FaLinkedin size={18} />
                </span>
                <span className="flex flex-1 flex-col">
                  <span className="font-mono text-body-xs uppercase tracking-[0.12em] text-primary-200">
                    {t("contact.linkedinLabel")}
                  </span>
                  <span className="text-body-md font-medium">
                    {t("contact.linkedinValue")}
                  </span>
                </span>
                <LuArrowUpRight
                  size={18}
                  aria-hidden="true"
                  className="text-primary-200 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
                <span className="sr-only">{tc("a11y.opensInNewTab")}</span>
              </a>
            </li>

            <li className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              <a href={`tel:${CONTACTS.PHONE}`} className={ROW_CLASSES}>
                <span className={ICON_CLASSES} aria-hidden="true">
                  <LuPhone size={18} />
                </span>
                <span className="flex flex-col">
                  <span className="font-mono text-body-xs uppercase tracking-[0.12em] text-primary-200">
                    {t("contact.phoneLabel")}
                  </span>
                  {/* O `tel:` leva o E.164; quem lê e quem ouve recebe o
                      formatado. */}
                  <span className="whitespace-nowrap text-body-md font-medium">
                    {CONTACTS.PHONE_DISPLAY}
                  </span>
                </span>
              </a>
              <button
                type="button"
                onClick={handleDownLoadCV}
                className={`${ROW_CLASSES} text-left`}
              >
                <span className={ICON_CLASSES} aria-hidden="true">
                  <LuDownload size={18} />
                </span>
                <span className="flex flex-col">
                  <span className="font-mono text-body-xs uppercase tracking-[0.12em] text-primary-200">
                    {t("contact.cvLabel")}
                  </span>
                  <span className="text-body-md font-medium">
                    {t("contact.download")}
                  </span>
                </span>
              </button>
            </li>
          </ul>
        </div>

        {/*
          O rótulo do botão já muda, mas quem usa leitor de tela não recebe
          aviso de um texto que troca sozinho. `role="status"` anuncia a
          mudança sem roubar o foco; a região fica sempre no DOM, porque uma
          região viva inserida junto com o texto costuma não ser anunciada.
        */}
        <p role="status" aria-live="polite" className="sr-only">
          {copyState === "idle" ? "" : t(`contact.${copyState}`)}
        </p>
      </div>
    </section>
  );
};
