import { FaLinkedin, FaMedium } from "react-icons/fa";
import { FaGithubAlt } from "react-icons/fa";
import { CONTACTS } from "../../../shared/constants";

export const SOCIALS = [
  {
    icon: FaGithubAlt,
    name: "GitHub",
    href: CONTACTS.GITHUB,
  },
  {
    icon: FaLinkedin,
    name: "LinkedIn",
    href: CONTACTS.LINKEDIN,
  },
  {
    icon: FaMedium,
    name: "Medium",
    href: CONTACTS.MEDIUM,
  },
];

/**
 * Início da carreira em produtos financeiros (Loldesign, alocado na
 * Fretebras), como está na seção de carreira. Fica como data e não como
 * número fixo para o "4+" do hero não envelhecer sozinho.
 */
const CAREER_START = new Date(2022, 1, 1);

const YEAR_MS = 365.25 * 24 * 60 * 60 * 1000;

/** Anos completos desde o início da carreira; o "+" fica no texto. */
export const yearsOfExperience = (now: Date = new Date()): number =>
  Math.max(1, Math.floor((now.getTime() - CAREER_START.getTime()) / YEAR_MS));
