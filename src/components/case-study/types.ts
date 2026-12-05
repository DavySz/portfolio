export interface CaseStudyProps {
  /** Numeração do case, já formatada ("01"). Decoração: fica fora do nome. */
  index: string;
  /** Onde aconteceu, em texto curto ("Fretebras · Fintech"). */
  context: string;
  title: string;
  /** Qual foi o papel do Davy no case, em uma frase curta. */
  role: string;
  roleLabel: string;
  /** Problema, abordagem e resultado, nessa ordem, com os rótulos já traduzidos. */
  sections: { label: string; text: string }[];
  stack: string[];
  stackLabel: string;
  /** Destaque opcional: um número grande com a legenda embaixo. */
  highlight?: { value: string; label: string };
}
