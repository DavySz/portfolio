import type { TFunction } from "i18next";
import type { CaseStudyProps } from "../../../components/case-study/types";

/**
 * Os cases de trabalho, na ordem em que a história se conta: a observabilidade
 * que liga as camadas, os SDKs que são a camada de baixo do diagrama do "Sobre"
 * e o onboarding que mostra tudo isso num produto entregue.
 *
 * Regra do conteúdo (ver `CLAUDE.md`): nada de métrica de produção, nome de
 * sistema interno ou print. O único número é o prazo do onboarding, que mede o
 * trabalho e não a operação da empresa.
 *
 * Mesmo desenho de `getCareer`: chaves nomeadas e um `t()` explícito por
 * texto, porque o projeto não tem augmentation de tipos do i18next.
 */
const CASES = ["observability", "sdks", "onboarding"] as const;

/** A stack não é traduzida: são nomes próprios de tecnologia. */
const STACKS: Record<(typeof CASES)[number], string[]> = {
  observability: [
    "W3C Trace Context",
    "OpenTelemetry",
    "Grafana Tempo",
    "Module Federation",
    "NestJS",
    "Kafka",
  ],
  sdks: ["TypeScript", "IndexedDB", "Private npm registry", "Semantic versioning"],
  onboarding: ["React 19", "Vite", "Design System", "Playwright", "MSW"],
};

export const getCases = (
  t: TFunction<"home", undefined>
): CaseStudyProps[] =>
  CASES.map((id, position) => ({
    index: String(position + 1).padStart(2, "0"),
    context: t("work.context"),
    title: t(`work.items.${id}.title`),
    role: t(`work.items.${id}.role`),
    roleLabel: t("work.labels.role"),
    sections: [
      { label: t("work.labels.problem"), text: t(`work.items.${id}.problem`) },
      { label: t("work.labels.approach"), text: t(`work.items.${id}.approach`) },
      { label: t("work.labels.outcome"), text: t(`work.items.${id}.outcome`) },
    ],
    stack: STACKS[id],
    stackLabel: t("work.labels.stack"),
    highlight:
      id === "onboarding"
        ? {
            value: t("work.items.onboarding.highlight.value"),
            label: t("work.items.onboarding.highlight.label"),
          }
        : undefined,
  }));
