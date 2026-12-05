import type { IconType } from "react-icons";

export interface SkillCardProps {
  data: {
    icon: IconType;
    link: string;
    title: string;
  };
}

export interface SkillGroup {
  /** Chave estável, para `key` e para o rótulo traduzido. */
  id: string;
  label: string;
  items: SkillCardProps["data"][];
}
