import { memo } from "react";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import type { LoadingProps } from "./types";

export const Loading = memo<LoadingProps>(({ size = "md" }) => {
  const { t } = useTranslation("component");
  const getSizeClasses = () => {
    switch (size) {
      case "sm":
        return "h-4 w-4";
      case "md":
        return "h-7 w-7";
      case "lg":
        return "h-10 w-10";
      default:
        return "h-7 w-7";
    }
  };

  return (
    /* `role="status"`: o spinner sozinho é mudo, e é ele que aparece enquanto
       uma seção ou um artigo carrega (WCAG 4.1.3). */
    <div role="status" className="flex items-center justify-center">
      <div
        aria-hidden="true"
        className={clsx(
          "animate-spin rounded-full border-t-2 border-r-2 border-transparent border-primary-600",
          getSizeClasses(),
        )}
      />
      <span className="sr-only">{t("a11y.loading")}</span>
    </div>
  );
});
