import type { IconType } from "react-icons";

export interface Service {
  title: string;
  description: string;
  icon: IconType;
  /** Pinta o item com a cor da marca em vez da superfície neutra. */
  isHighlighted: boolean;
}

export interface ServiceListProps {
  data: Service[];
}
