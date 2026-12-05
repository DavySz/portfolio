import { getLinks, SOCIALS } from "./constants";
import { Link } from "../../../components/link";
import { Text } from "../../../components/text";
import { Wordmark } from "../../../components/wordmark";
import { ExternalLink } from "../../../components/external-link";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useGravityMode } from "../../../hooks/useGravityMode/use-gravity-mode";
import { onMenuLinkClick } from "../../../hooks/useRoute/use-route";
import { setGravityActive } from "../../../physics/gravity-mode";

/**
 * Rodapé.
 *
 * Rebranding: deixa de ser um bloco roxo-escuro com e-mail e telefone
 * repetidos — o painel de contato logo acima já é o fechamento da página, e
 * dois blocos escuros colados se liam como um só. Agora é discreto, na cor da
 * página: marca, frase, navegação, redes e o botão da gravidade.
 */
export const Footer: React.FC = () => {
  const { t } = useTranslation("home");
  const { t: tc } = useTranslation("component");
  const gravity = useGravityMode();

  return (
    <footer className="px-6 pb-10 pt-8 md:pb-14">
      <div className="mx-auto w-full max-w-content">
        <div className="flex flex-col gap-10 border-b border-line pb-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-sm">
            <Wordmark />
            <Text
              as="p"
              variant="bodyText"
              color="muted"
              className="mt-4 text-body-sm"
            >
              {t("footer.tagline")}
            </Text>
          </div>

          {/* `<nav>` com nome: são links de navegação, e sem isso a lista era
              um amontoado de âncoras que o leitor de tela não sabia pular. */}
          <nav aria-label={tc("a11y.footerNavigation")}>
            <ul className="grid grid-cols-2 gap-x-6 sm:grid-cols-3">
              {getLinks(t).map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={(event) => onMenuLinkClick(event, link.href)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            {SOCIALS.map((social) => (
              <ExternalLink
                href={social.href}
                variant="secondary"
                icon={social.icon}
                label={tc("a11y.openProfile", { network: social.name })}
                key={social.name}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col-reverse gap-4 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <span className="font-mono text-body-xs uppercase tracking-[0.12em] text-ink-muted">
            © {new Date().getFullYear()} Davy de Souza Assunção · {t("footer.copyright")}
          </span>
          {/* Discreto, não escondido: é um botão de verdade, alcançável por
              teclado e anunciado por leitor de tela. Some com reduced motion.
              Só liga: com o modo ativo, a saída é o botão flutuante do
              `GravityMode`. Este fica `invisible` (e não desmontado) para o
              foco voltar a ele quando o modo desligar. */}
          {gravity.available && (
            <button
              type="button"
              onClick={() => setGravityActive(true)}
              data-no-physics
              className={clsx(
                "min-h-[44px] self-start font-sans text-body-sm text-ink-muted underline decoration-dotted underline-offset-4 transition-colors duration-200 hover:text-accent-strong sm:self-auto",
                "focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page",
                gravity.active && "invisible"
              )}
            >
              {tc("gravity.enable")}
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
