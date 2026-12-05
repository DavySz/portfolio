import type { TFunction } from "i18next";
import { LuBoxes } from "react-icons/lu";
import {
  SiAndroid,
  SiApachekafka,
  SiFigma,
  SiGrafana,
  SiJavascript,
  SiKotlin,
  SiMongodb,
  SiNestjs,
  SiNodedotjs,
  SiOpentelemetry,
  SiRancher,
  SiReact,
  SiTypescript,
  SiWebpack,
} from "react-icons/si";
import type { SkillGroup } from "../../../components/skill-card/types";

/**
 * A stack, agrupada pelo papel que cada ferramenta cumpre.
 *
 * Antes era uma lista plana de oito logos. Agrupar diz mais do que a lista:
 * mostra que o trabalho atravessa frontend, BFF, mobile e observabilidade —
 * que é exatamente o posicionamento do resto da página. As ferramentas novas
 * (Module Federation, Webpack, MongoDB, Kafka, Grafana, OpenTelemetry,
 * Rancher) já estavam na stack da seção de carreira.
 */
export const getSkillGroups = (
  t: TFunction<"home", undefined>
): SkillGroup[] => [
  {
    id: "frontend",
    label: t("skills.groups.frontend"),
    items: [
      { icon: SiReact, title: "React", link: "https://react.dev/" },
      {
        icon: SiTypescript,
        title: "TypeScript",
        link: "https://www.typescriptlang.org/docs/",
      },
      {
        icon: SiJavascript,
        title: "JavaScript",
        link: "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
      },
      {
        icon: LuBoxes,
        title: "Module Federation",
        link: "https://module-federation.io/",
      },
      { icon: SiWebpack, title: "Webpack", link: "https://webpack.js.org/" },
      { icon: SiFigma, title: "Figma", link: "https://www.figma.com/" },
    ],
  },
  {
    id: "backend",
    label: t("skills.groups.backend"),
    items: [
      { icon: SiNodedotjs, title: "Node.js", link: "https://nodejs.org/" },
      { icon: SiNestjs, title: "NestJS", link: "https://docs.nestjs.com/" },
      {
        icon: SiMongodb,
        title: "MongoDB",
        link: "https://www.mongodb.com/docs/",
      },
      { icon: SiApachekafka, title: "Kafka", link: "https://kafka.apache.org/" },
    ],
  },
  {
    id: "mobile",
    label: t("skills.groups.mobile"),
    items: [
      {
        icon: SiReact,
        title: "React Native",
        link: "https://reactnative.dev/",
      },
      {
        icon: SiKotlin,
        title: "Kotlin",
        link: "https://kotlinlang.org/docs/home.html",
      },
      {
        icon: SiAndroid,
        title: "Android",
        link: "https://developer.android.com/",
      },
    ],
  },
  {
    id: "platform",
    label: t("skills.groups.platform"),
    items: [
      { icon: SiGrafana, title: "Grafana", link: "https://grafana.com/docs/" },
      {
        icon: SiOpentelemetry,
        title: "OpenTelemetry",
        link: "https://opentelemetry.io/docs/",
      },
      { icon: SiRancher, title: "Rancher", link: "https://ranchermanager.docs.rancher.com/" },
    ],
  },
];
