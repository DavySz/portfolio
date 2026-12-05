import type { ProjectCardProps } from "../../../components/project-card/types";
import PlanningThumb from "../../../assets/planning-poker-thumb.webp";
import PlanningThumbHalf from "../../../assets/planning-poker-thumb@half.webp";
import GoFinancesThumb from "../../../assets/go-finances-thumb.webp";
import GoFinancesThumbHalf from "../../../assets/go-finances-thumb@half.webp";
import QuezzyThumb from "../../../assets/quezzy-thumb.webp";
import QuezzyThumbHalf from "../../../assets/quezzy-thumb@half.webp";
import RentxThumb from "../../../assets/rentx-thumb.webp";
import RentxThumbHalf from "../../../assets/rentx-thumb@half.webp";
import type { TFunction } from "i18next";

export const getProjects = (
  t: TFunction<"home", undefined>
): ProjectCardProps[] => [
  {
    name: t("projects.items.quezzy.name"),
    description: t("projects.items.quezzy.description"),
    link: "https://github.com/davysz/quezzy",
    category: t("projects.categories.mobile"),
    thumb: { src: QuezzyThumb, half: QuezzyThumbHalf, width: 1200 },
  },
  {
    name: t("projects.items.poker.name"),
    description: t("projects.items.poker.description"),
    link: "https://github.com/davysz/planning-poker",
    category: t("projects.categories.web"),
    thumb: { src: PlanningThumb, half: PlanningThumbHalf, width: 1200 },
  },
  {
    name: t("projects.items.rentx.name"),
    description: t("projects.items.rentx.description"),
    link: "https://github.com/davysz/rentx",
    category: t("projects.categories.mobile"),
    thumb: { src: RentxThumb, half: RentxThumbHalf, width: 1200 },
  },
  {
    name: t("projects.items.finances.name"),
    description: t("projects.items.finances.description"),
    link: "https://github.com/davysz/go-finances-mobile",
    category: t("projects.categories.mobile"),
    thumb: { src: GoFinancesThumb, half: GoFinancesThumbHalf, width: 1200 },
  },
];
