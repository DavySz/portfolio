import type { ImageSource } from "../responsive-image/types";

export interface ProjectCardProps {
  /** Nome do projeto, que é o nome acessível do link. */
  name: string;
  description: string;
  /** Plataforma e stack, já traduzidas. Antes era uma união de 21 literais em
   *  inglês, dos quais o site usava dois — e que aparecia em inglês também na
   *  versão em português. */
  category: string;
  thumb: ImageSource;
  link: string;
}
