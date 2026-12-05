import type { ButtonVariant } from "../button/types";

interface ExternalLinkBaseProps {
  href: string;
  variant?: ButtonVariant;
  icon?: React.ElementType;
  full?: boolean;
}

/**
 * Com texto visível, o nome vem dele e `label` é opcional. Sem texto (link só
 * de ícone), `label` é obrigatório: sem ele o nome acessível virava
 * "undefined — abre em nova aba".
 */
export type ExternalLinkProps = ExternalLinkBaseProps &
  (
    | { children: React.ReactNode; label?: string }
    | { children?: undefined; label: string }
  );
