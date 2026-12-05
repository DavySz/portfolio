import clsx from "clsx";
import type { ButtonProps } from "./types";
import { Loading } from "../loading";
import {
  BASE_CLASSES,
  LABEL_CLASSES,
  iconColor,
  labelClasses,
  shapeClasses,
  surfaceClasses,
} from "./styles";

/**
 * O pulsar no clique (`animate-pulse` controlado por estado de mouse) saiu no
 * rebranding: o retorno de toque agora é o `active:translate-y-0` do estilo
 * base, que é CSS puro e não re-renderiza o botão a cada mousedown.
 */
export const Button: React.FC<ButtonProps> = ({
  variant = "primary",
  isLoading = false,
  full = false,
  icon: Icon,
  disabled,
  children,
  type,
  ...rest
}) => {
  const hasLabel = Boolean(children);

  return (
    <button
      {...rest}
      className={clsx(
        BASE_CLASSES,
        disabled ? "bg-gray-400" : surfaceClasses(variant),
        shapeClasses(variant, hasLabel),
        {
          "w-full": full,
          "cursor-not-allowed opacity-60": disabled,
        }
      )}
      disabled={disabled}
      /* `button` por padrão: dentro de um <form>, o padrão do HTML é submit,
         e um botão de rede social não deveria enviar formulário. Quem
         precisar de submit passa type explicitamente. */
      type={type ?? "button"}
    >
      {hasLabel && !isLoading && (
        <span
          className={clsx(
            LABEL_CLASSES,
            disabled ? "text-white" : labelClasses(variant)
          )}
        >
          {children}
        </span>
      )}
      {Icon && !isLoading && (
        <span
          aria-hidden="true"
          className={clsx(
            "transition-transform duration-200 ease-out group-hover:translate-x-0.5",
            labelClasses(variant)
          )}
        >
          <Icon size={hasLabel ? 18 : 20} color={iconColor(variant)} />
        </span>
      )}
      {isLoading && <Loading />}
    </button>
  );
};
