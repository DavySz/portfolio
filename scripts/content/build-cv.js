/**
 * Gera os dois PDFs de currículo em `public/pdfs`, PT e EN, a partir do
 * conteúdo declarado aqui.
 *
 * Os dois arquivos existiam só como binário, sem fonte: o PT tinha sido gerado
 * por uma ferramenta (ReportLab, com DejaVu embarcada, 73 KB) e o EN à mão
 * (Helvetica, 3 KB). O resultado é que as duas versões do mesmo currículo não
 * eram o mesmo documento — tipografia diferente, marcador diferente e datas em
 * formatos diferentes ("03/06/2025" contra "Jun 2025"). Sem fonte, atualizar
 * uma frase significava reescrever o PDF.
 *
 * Agora o conteúdo mora em `CONTENT` e o layout é o mesmo para os dois idiomas.
 *
 * O gerador é Node puro de propósito: o currículo é texto corrido em duas
 * colunas de nada, e uma dependência de PDF no projeto por causa de dois
 * arquivos estáticos não se paga. Só as 14 fontes padrão do PDF são usadas
 * (Helvetica e Helvetica-Bold), então nada é embarcado e o arquivo fica pequeno.
 * O preço é `WIDTHS`: sem fonte embarcada, a quebra de linha precisa das
 * métricas da Helvetica escritas aqui.
 *
 * Texto é escrito em WinAnsi (cp1252), que cobre todo o português. Qualquer
 * caractere fora disso — seta, emoji — vira erro em vez de sair como lixo no
 * PDF, e o layout estoura explicitamente se o conteúdo passar de uma página:
 * currículo de duas páginas é decisão de conteúdo, não acidente de gerador.
 *
 * A redação segue a mesma regra do site: nada de nome de sistema interno nem
 * de contagem de time e aplicações. Os PDFs são servidos de `davysz.com/pdfs`,
 * então têm a mesma exposição pública do texto da landing — "SDK de utilitários
 * compartilhado" no lugar do nome do pacote, "ecossistema de Micro Frontends"
 * no lugar do número deles.
 *
 * Não roda no build. O currículo muda por decisão, não a cada deploy, e os
 * PDFs versionados são o que o site serve.
 *
 * Uso: yarn content:cv
 */
import { writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const OUT_DIR = resolve(ROOT, "public/pdfs");

/*
 * Espelha `CONTACTS` de `src/shared/constants.ts`. Como em `build-feeds.js`,
 * este script roda em Node puro e não importa o módulo TypeScript — as duas
 * listas devem mudar juntas. O slug do LinkedIn terminava em `0b748318` nos
 * dois PDFs antigos, sem o `0` final: o link do currículo não abria o perfil.
 */
const CONTACT = {
  phone: "+55 92 99293-9794",
  email: "davydesouzabar@gmail.com",
  site: "davysz.com",
  github: "github.com/DavySz",
  linkedin: "linkedin.com/in/davy-de-souza-assuncao-0b7483180",
};

const NAME = "Davy de Souza Assunção";

/*
 * O conteúdo das duas versões, lado a lado para não dessincronizarem de novo.
 *
 * As frentes, os produtos e os desafios são os mesmos da seção de carreira do
 * site (`src/pages/home/career/constants.ts` e os locales de `home`), em forma
 * de currículo: a Fretebras aparece como dois cargos, porque é isso que o
 * recrutador lê, enquanto o site mostra a casa com a promoção dentro.
 */
const CONTENT = {
  en: {
    headline:
      "Senior Frontend Engineer · Architecture · Platforms · Micro Frontends · BFF",
    location: "Manaus, AM, Brazil",
    sections: {
      profile: "PROFILE",
      experience: "PROFESSIONAL EXPERIENCE",
      education: "EDUCATION",
      skills: "SKILLS",
    },
    profile:
      "Frontend Software Engineer in financial products and digital platforms, working beyond feature delivery: architecture, platforms, technical standards and the systemic evolution of frontend ecosystems. Currently working across Fretebras' fintech unit, where I founded the Frontend Pool and act as its technical reference.",
    experience: [
      {
        company: "Fretebras Internet e Serviços Ltda.",
        role: "Senior Frontend Engineer",
        period: "Jun 2025 – Present",
        stack:
          "React · TypeScript · Node.js/NestJS · Micro Frontends · BFF · Kafka",
        bullets: [
          "Founded the fintech Frontend Pool, defining its operating model, responsibilities, processes, documentation and guidelines; the pilot model was later adopted by the Marketplace unit as well.",
          "Work across the whole fintech unit — B2B Credit, B2C Credit, BaaS and Payments — in an ecosystem of Micro Frontends and BFFs owned by the frontend team itself.",
          "Technical reference for the Pool: code review, work distribution, RFCs/ADRs, technical debt prioritization, developer mentoring and representing frontend with Product and Design.",
          "Built a shared utilities SDK in TypeScript for the entity rules once duplicated in every Micro Frontend — CPF, CNPJ, documents and dates — now also shipped in the templates for new MFEs. The 2026 move to alphanumeric CNPJ was rolled out through a single central update.",
          "Built the in-house tracking SDK, the event orchestrator between applications and the collector, with batching, retry with backoff, failure persistence in IndexedDB, context enrichment and delivery through a BFF to Kafka, cutting product tracking costs sharply; also the in-house error reporting SDK.",
          "Made the case for frontend owning its own BFFs and then built them in TypeScript/NestJS: architecture, templates, endpoints, authentication and authorization (including DPoP) and observability.",
          "Micro Frontends with React, Webpack and Module Federation: creating remotes, wiring cross-remote communication through context and events, and solving runtime, communication and chunk loading issues in production.",
          "Defined the ecosystem's technical standards — BFFs, state machines, Command Pattern, tracking decorators, observability and shared libraries.",
          "Raised the engineering floor across the repositories: a mandatory two-approval review gate, secret scanning, fixes to the central pipeline's gates and remediation of credential and sensitive-data exposure.",
          "AI applied to the workflow: a Figma plugin that turns a screen into a spec AI coding agents can read, with annotated markdown, resolved design tokens, an HTML catalog and an accessibility review.",
        ],
      },
      {
        company: "Fretebras Internet e Serviços Ltda.",
        role: "Mid-level Frontend Engineer",
        period: "Jun 2024 – Jun 2025",
        stack: "React · TypeScript · React Native · Kotlin",
        bullets: [
          "B2B Credit, B2C Credit and corporate internet banking with React and TypeScript: digital account, debit, credit, statements, PIX, cards and TED.",
          "Rollout and evolution of the company Design System across the frontend applications, including legacy code cleanup and new feature development.",
          "Technical and product refinement, planning and retrospectives, with growing involvement in architecture, quality and technical decisions.",
          "Transition into cross-team work across the fintech unit, which led to the promotion to Senior.",
        ],
      },
      {
        company: "Loldesign Soluções Digitais Ltda.",
        role: "Mid-level Full Stack Engineer",
        period: "Feb 2022 – Jun 2024",
        stack: "React Native · React · TypeScript · Kotlin · Java",
        bullets: [
          "Products for Fretebras, with React Native on mobile and React/TypeScript in the back office.",
          "Integrated a React Native application into an existing native Android app in Kotlin/Java, building the bridge between the two environments and handling Gradle and dependency compatibility in a white-label platform.",
          "Rede Credenciada, later Redes e Benefícios: fuel stations and refuelling, payments, cashback, insurance and assistance, plus occasional work on banking features such as PIX, cards and TED.",
          "First hands-on experience with plugin architecture, Design Systems, Clean Code, design patterns, testing and frontend architectural organization.",
        ],
      },
    ],
    education: [
      "FIAP — Systems Analysis and Development · 2023–2025",
      "Fundação Matias Machline — Technical High School in Information Technology · 2019–2021",
    ],
    skills: [
      [
        "Frontend",
        "React, TypeScript, JavaScript, React Native, Next.js, Angular, Micro Frontends, Webpack, Module Federation, Design Systems, Feature-Sliced Design",
      ],
      [
        "Backend / BFF",
        "Node.js, NestJS, BFF, MongoDB, Kafka, Java, Spring Boot, Kotlin",
      ],
      [
        "Architecture",
        "Software Architecture, Clean Architecture, Hexagonal Architecture, DDD, Design Patterns, Clean Code, SOLID, State Machines",
      ],
      [
        "Observability",
        "Sentry, Grafana, Rancher, tracking and error notification SDKs, OpenTelemetry patterns",
      ],
      [
        "Engineering",
        "RFCs, ADRs, code review, testing, TDD, technical debt, mentoring, Agile, Scrum, Kanban",
      ],
    ],
    languages: ["Languages", "Portuguese (native) · English (professional)"],
  },
  pt: {
    headline:
      "Senior Frontend Engineer · Arquitetura · Plataformas · Micro Frontends · BFF",
    location: "Manaus, AM, Brasil",
    sections: {
      profile: "PERFIL",
      experience: "EXPERIÊNCIA PROFISSIONAL",
      education: "FORMAÇÃO",
      skills: "COMPETÊNCIAS",
    },
    profile:
      "Engenheiro de Software Frontend em produtos financeiros e plataformas digitais, atuando além da entrega de features: arquitetura, plataformas, padrões técnicos e evolução sistêmica de ecossistemas frontend. Hoje atua de forma transversal na Fintech da Fretebras, onde fundou o Pool Frontend e é a referência técnica do modelo.",
    experience: [
      {
        company: "Fretebras Internet e Serviços Ltda.",
        role: "Desenvolvedor Frontend Sênior",
        period: "jun 2025 – atual",
        stack:
          "React · TypeScript · Node.js/NestJS · Micro Frontends · BFF · Kafka",
        bullets: [
          "Fundou o Pool Frontend da Fintech, definindo modelo operacional, responsabilidades, processos, documentação e guidelines; o modelo piloto passou a ser adotado também pelo Marketplace.",
          "Atuação transversal em toda a Fintech — Crédito B2B, Crédito B2C, BaaS e Pagamentos — em um ecossistema de Micro Frontends e BFFs mantidos pelo próprio frontend.",
          "Referência técnica do Pool: code review, distribuição de trabalho, RFCs/ADRs, priorização de débito técnico, mentoria de desenvolvedores e representação do frontend junto a Produto e Design.",
          "Criou um SDK de utilitários em TypeScript com as regras de entidade antes duplicadas em cada Micro Frontend — CPF, CNPJ, documentos e datas — e que hoje também entra nos templates de MFE novo. Quando o CNPJ alfanumérico chegou em 2026, a mudança foi em um lugar só.",
          "Criou o SDK de tracking próprio, orquestrador de eventos entre as aplicações e o collector, com batching, retry com backoff, persistência de falhas em IndexedDB, enriquecimento de contexto e entrega via BFF ao Kafka, com forte redução no custo de tracking de produto; e também o SDK de notificação de erros.",
          "Defendeu que o frontend mantivesse os próprios BFFs e então os criou em TypeScript/NestJS: arquitetura, templates, endpoints, autenticação e autorização (inclusive DPoP) e observabilidade.",
          "Micro Frontends com React, Webpack e Module Federation: criação de remotes, comunicação entre remotes por contexto e eventos e resolução de problemas de runtime, comunicação e chunk loading em produção.",
          "Definição dos padrões técnicos do ecossistema — BFFs, state machines, Command Pattern, decorators de tracking, observabilidade e bibliotecas compartilhadas.",
          "Elevou o piso de engenharia nos repositórios: gate obrigatório de duas aprovações em review, secret scanning, correção dos gates do pipeline central e remediação de exposição de credenciais e dados sensíveis.",
          "IA aplicada ao fluxo de trabalho: plugin de Figma que transforma uma tela em spec legível por agentes de código, com markdown anotado, design tokens resolvidos, catálogo HTML e revisão de acessibilidade.",
        ],
      },
      {
        company: "Fretebras Internet e Serviços Ltda.",
        role: "Desenvolvedor Frontend Pleno",
        period: "jun 2024 – jun 2025",
        stack: "React · TypeScript · React Native · Kotlin",
        bullets: [
          "Crédito B2B, Crédito B2C e Internet Banking PJ com React e TypeScript: conta digital, débito, crédito, extrato, PIX, cartões e TED.",
          "Adoção e evolução do Design System da empresa nas aplicações frontend, incluindo limpeza de código legado e desenvolvimento de novas funcionalidades.",
          "Refinamento técnico e de produto, planejamento e retrospectivas, com atuação crescente em arquitetura, qualidade e decisões técnicas.",
          "Transição para atuação transversal na Fintech, que resultou na promoção a Sênior.",
        ],
      },
      {
        company: "Loldesign Soluções Digitais Ltda.",
        role: "Desenvolvedor Full Stack Pleno",
        period: "fev 2022 – jun 2024",
        stack: "React Native · React · TypeScript · Kotlin · Java",
        bullets: [
          "Produtos para a Fretebras, com React Native no mobile e React/TypeScript no back office.",
          "Integrou uma aplicação React Native a um app Android nativo em Kotlin/Java já existente, criando a bridge entre os dois ambientes e lidando com Gradle e compatibilidade de dependências em plataforma white-label.",
          "Rede Credenciada, que depois virou Redes e Benefícios: postos de combustível e abastecimento, pagamentos, cashback, seguros e assistência, além de participação pontual em funcionalidades bancárias como PIX, cartões e TED.",
          "Primeira experiência prática com arquitetura de plugins, Design System, Clean Code, padrões de projeto, testes e organização arquitetural de frontend.",
        ],
      },
    ],
    education: [
      "FIAP — Análise e Desenvolvimento de Sistemas · 2023–2025",
      "Fundação Matias Machline — Ensino Médio Técnico em Informática · 2019–2021",
    ],
    skills: [
      [
        "Frontend",
        "React, TypeScript, JavaScript, React Native, Next.js, Angular, Micro Frontends, Webpack, Module Federation, Design Systems, Feature-Sliced Design",
      ],
      [
        "Backend / BFF",
        "Node.js, NestJS, BFF, MongoDB, Kafka, Java, Spring Boot, Kotlin",
      ],
      [
        "Arquitetura",
        "Software Architecture, Clean Architecture, Hexagonal Architecture, DDD, Design Patterns, Clean Code, SOLID, State Machines",
      ],
      [
        "Observabilidade",
        "Sentry, Grafana, Rancher, SDKs de tracking e notificação de erros, padrões OpenTelemetry",
      ],
      [
        "Engenharia",
        "RFCs, ADRs, code review, testes, TDD, débito técnico, mentoria, Agile, Scrum, Kanban",
      ],
    ],
    languages: ["Idiomas", "Português (nativo) · Inglês (profissional)"],
  },
};

const PAGE = { width: 595.2756, height: 841.8898 };

/*
 * Medidas em pontos, herdadas do PDF em inglês que já existia — ele cabia em
 * uma página e a proporção estava boa. Só o nome desceu um pouco, para abrir
 * espaço às duas linhas de contato.
 */
const LAYOUT = {
  left: 42,
  right: 42,
  top: 64,
  bottom: 44,
  body: { size: 9, leading: 11 },
  bulletIndent: 11,
  gray: { title: 0, headline: 0.28, contact: 0.35, body: 0.12 },
};

const FONT = { regular: "F1", bold: "F2" };

/*
 * Larguras da Helvetica e da Helvetica-Bold (AFM), em milésimos de em, para os
 * caracteres imprimíveis ASCII. Na Helvetica o acento não muda a largura do
 * glifo, então `ã` mede o mesmo que `a` — `baseOf` resolve isso e evita repetir
 * a tabela para toda a faixa Latin-1.
 */
const ASCII_WIDTHS = {
  F1: "278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584",
  F2: "278 333 474 556 556 889 722 238 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 333 333 584 584 584 611 975 722 722 722 722 667 611 778 722 278 556 722 611 833 722 778 667 778 722 667 611 722 667 944 667 667 611 333 278 333 584 556 333 556 611 556 611 556 333 611 611 278 278 556 278 889 611 611 611 611 389 556 333 611 556 778 556 556 500 389 280 389 584",
};

const WIDTHS = Object.fromEntries(
  Object.entries(ASCII_WIDTHS).map(([font, row]) => [
    font,
    row.split(" ").map(Number),
  ])
);

/** Caracteres fora do Latin-1 que o currículo usa, nos códigos do WinAnsi. */
const WINANSI_EXTRA = {
  "•": 0x95,
  "–": 0x96,
  "—": 0x97,
  "‘": 0x91,
  "’": 0x92,
  "“": 0x93,
  "”": 0x94,
  "…": 0x85,
};

/** Largura do glifo, em milésimos de em, para um caractere WinAnsi. */
const CHAR_WIDTHS = {
  0x95: 350,
  0x96: 556,
  0x97: 1000,
  0x91: 222,
  0x92: 222,
  0x93: 333,
  0x94: 333,
  0x85: 1000,
  0xa0: 278,
  0xb7: 278,
};

/*
 * Letra ASCII equivalente a um acentuado, para medir. Cobre o que aparece em
 * português e nos nomes próprios do currículo.
 */
const BASE_LETTERS = {
  á: "a",
  â: "a",
  ã: "a",
  à: "a",
  ä: "a",
  é: "e",
  ê: "e",
  è: "e",
  ë: "e",
  í: "i",
  î: "i",
  ì: "i",
  ï: "i",
  ó: "o",
  ô: "o",
  õ: "o",
  ò: "o",
  ö: "o",
  ú: "u",
  û: "u",
  ù: "u",
  ü: "u",
  ç: "c",
  ñ: "n",
};

const baseOf = (char) => BASE_LETTERS[char.toLowerCase()] ?? char;

/** Converte para WinAnsi; qualquer caractere sem equivalente é erro. */
const toWinAnsi = (text) => {
  const bytes = [...text].map((char) => {
    const extra = WINANSI_EXTRA[char];
    if (extra) return extra;

    const code = char.codePointAt(0);
    if (code === 0x0a) return code;
    if (code >= 0x20 && code <= 0x7e) return code;
    if (code >= 0xa0 && code <= 0xff) return code;

    throw new Error(
      `Caractere fora do WinAnsi no currículo: "${char}" (U+${code
        .toString(16)
        .toUpperCase()
        .padStart(4, "0")}) em "${text.slice(0, 60)}"`
    );
  });

  return Buffer.from(bytes);
};

const measure = (text, font, size) => {
  const total = [...text].reduce((sum, char) => {
    const code = WINANSI_EXTRA[char] ?? char.codePointAt(0);
    if (CHAR_WIDTHS[code]) return sum + CHAR_WIDTHS[code];

    const ascii = baseOf(char).codePointAt(0);
    const width =
      ascii >= 0x20 && ascii <= 0x7e ? WIDTHS[font][ascii - 0x20] : 556;

    return sum + width;
  }, 0);

  return (total * size) / 1000;
};

/** Quebra o parágrafo em linhas que cabem em `maxWidth`. */
const wrap = (text, font, size, maxWidth) => {
  const lines = [];
  let current = "";

  for (const word of text.split(" ")) {
    const candidate = current ? `${current} ${word}` : word;

    if (current && measure(candidate, font, size) > maxWidth) {
      lines.push(current);
      current = word;
      continue;
    }

    current = candidate;
  }

  if (current) lines.push(current);

  return lines;
};

const escape = (text) => text.replace(/([\\()])/g, "\\$1");

/**
 * Compositor de uma página: acumula operadores de conteúdo com o cursor em
 * `y` descendo, e estoura se passar da margem inferior.
 */
const createPage = () => {
  const ops = [];
  const contentWidth = PAGE.width - LAYOUT.left - LAYOUT.right;
  let y = PAGE.height - LAYOUT.top;

  const draw = (text, { x, font, size, gray }) => {
    /*
     * A quebra de linha depende de `WIDTHS` estar certa. Se alguma métrica
     * estiver errada, o sintoma é texto passando da margem direita sem aviso —
     * então a linha é conferida aqui, já posicionada, e não só no `wrap`.
     */
    const rightEdge = x + measure(text, font, size);
    if (rightEdge > PAGE.width - LAYOUT.right + 0.5) {
      throw new Error(
        `Linha passou ${(rightEdge - PAGE.width + LAYOUT.right).toFixed(
          1
        )}pt da margem direita: "${text.slice(0, 60)}"`
      );
    }

    ops.push(
      `BT ${gray.toFixed(3)} g /${font} ${size} Tf ${x.toFixed(2)} ${y.toFixed(
        2
      )} Td (${escape(text)}) Tj ET`
    );
  };

  return {
    get overflow() {
      return LAYOUT.bottom - y;
    },

    space(amount) {
      y -= amount;
    },

    /** Uma linha centralizada, para o cabeçalho. */
    centered(text, { font, size, gray, leading }) {
      y -= leading;
      draw(text, { x: (PAGE.width - measure(text, font, size)) / 2, font, size, gray });
    },

    /** Título de seção com a régua embaixo. */
    section(title) {
      y -= 16.6;
      draw(title, {
        x: LAYOUT.left,
        font: FONT.bold,
        size: 10,
        gray: LAYOUT.gray.title,
      });

      const rule = y - 3.2;
      ops.push(
        `0.78 G 0.6 w ${LAYOUT.left.toFixed(2)} ${rule.toFixed(
          2
        )} m ${(PAGE.width - LAYOUT.right).toFixed(2)} ${rule.toFixed(2)} l S`
      );
    },

    /**
     * Parágrafo quebrado em linhas. `indent` recua da segunda linha em diante,
     * que é o que faz o texto do marcador alinhar consigo mesmo.
     */
    paragraph(text, { font = FONT.regular, size = LAYOUT.body.size, gray = LAYOUT.gray.body, indent = 0, prefix } = {}) {
      const x = LAYOUT.left + indent;
      const lines = wrap(text, font, size, contentWidth - indent);

      lines.forEach((line, index) => {
        y -= LAYOUT.body.leading;

        if (index === 0 && prefix) {
          draw(prefix, { x: LAYOUT.left, font, size, gray });
        }

        draw(line, { x, font, size, gray });
      });
    },

    /** Linha com um rótulo em negrito e o resto em regular. */
    labelled(label, value, { separator = ": " } = {}) {
      const head = `${label}${separator}`;
      const headWidth = measure(head, FONT.bold, LAYOUT.body.size);
      const lines = wrap(
        value,
        FONT.regular,
        LAYOUT.body.size,
        contentWidth - headWidth
      );

      lines.forEach((line, index) => {
        y -= LAYOUT.body.leading;

        if (index === 0) {
          draw(head, {
            x: LAYOUT.left,
            font: FONT.bold,
            size: LAYOUT.body.size,
            gray: LAYOUT.gray.body,
          });
        }

        draw(line, {
          x: index === 0 ? LAYOUT.left + headWidth : LAYOUT.left,
          font: FONT.regular,
          size: LAYOUT.body.size,
          gray: LAYOUT.gray.body,
        });
      });
    },

    toContent() {
      return ops.join("\n");
    },
  };
};

const compose = (content) => {
  const page = createPage();

  page.centered(NAME, {
    font: FONT.bold,
    size: 18.5,
    gray: LAYOUT.gray.title,
    leading: 0,
  });
  page.centered(content.headline, {
    font: FONT.bold,
    size: 10,
    gray: LAYOUT.gray.headline,
    leading: 13.4,
  });
  page.centered(
    `${content.location} · ${CONTACT.phone} · ${CONTACT.email}`,
    { font: FONT.regular, size: 8, gray: LAYOUT.gray.contact, leading: 11.5 }
  );
  page.centered(
    `${CONTACT.site} · ${CONTACT.github} · ${CONTACT.linkedin}`,
    { font: FONT.regular, size: 8, gray: LAYOUT.gray.contact, leading: 9.8 }
  );

  page.section(content.sections.profile);
  page.space(3.4);
  page.paragraph(content.profile);

  page.section(content.sections.experience);
  content.experience.forEach((job) => {
    page.space(3.4);
    page.paragraph(`${job.company} — ${job.role}`, { font: FONT.bold });
    page.paragraph(`${job.period}  |  ${job.stack}`, {
      font: FONT.regular,
      size: 8.5,
      gray: LAYOUT.gray.contact,
    });

    job.bullets.forEach((bullet) => {
      page.paragraph(bullet, {
        indent: LAYOUT.bulletIndent,
        prefix: "•",
      });
    });
  });

  page.section(content.sections.education);
  page.space(3.4);
  content.education.forEach((item) => page.paragraph(item));

  page.section(content.sections.skills);
  page.space(3.4);
  content.skills.forEach(([label, value]) => page.labelled(label, value));
  page.labelled(content.languages[0], content.languages[1]);

  if (page.overflow > 0) {
    throw new Error(
      `O conteúdo passou ${page.overflow.toFixed(
        1
      )}pt da margem inferior. Corte texto ou aceite a segunda página.`
    );
  }

  return page.toContent();
};

/** Monta o PDF de uma página com as duas Helveticas padrão. */
const buildPdf = (content, title) => {
  const stream = deflateSync(toWinAnsi(content), { level: 9 });

  const objects = [
    "<</Type /Catalog /Pages 2 0 R>>",
    "<</Type /Pages /Kids [6 0 R] /Count 1>>",
    "<</Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding>>",
    "<</Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding>>",
    { dict: `<</Length ${stream.length} /Filter /FlateDecode>>`, stream },
    `<</Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE.width} ${PAGE.height}] /Resources <</Font <</F1 3 0 R /F2 4 0 R>>>> /Contents 5 0 R>>`,
    `<</Title (${escape(title)}) /Author (${escape(
      NAME
    )}) /Producer (scripts/content/build-cv.js)>>`,
  ];

  const chunks = [Buffer.from("%PDF-1.4\n%\xe2\xe3\xcf\xd3\n", "latin1")];
  const offsets = [];
  let length = chunks[0].length;

  objects.forEach((object, index) => {
    offsets.push(length);

    const header = Buffer.from(
      `${index + 1} 0 obj\n${
        typeof object === "string" ? object : object.dict
      }\n`,
      "latin1"
    );
    const body =
      typeof object === "string"
        ? Buffer.alloc(0)
        : Buffer.concat([
            Buffer.from("stream\n", "latin1"),
            object.stream,
            Buffer.from("\nendstream\n", "latin1"),
          ]);
    const footer = Buffer.from("endobj\n", "latin1");

    chunks.push(header, body, footer);
    length += header.length + body.length + footer.length;
  });

  const xref = [
    `xref\n0 ${objects.length + 1}\n`,
    "0000000000 65535 f \n",
    ...offsets.map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`),
  ].join("");

  chunks.push(
    Buffer.from(
      `${xref}trailer\n<</Size ${objects.length + 1} /Root 1 0 R /Info ${
        objects.length
      } 0 R>>\nstartxref\n${length}\n%%EOF\n`,
      "latin1"
    )
  );

  return Buffer.concat(chunks);
};

const TITLES = {
  en: "Davy de Souza Assunção — Senior Frontend Engineer",
  pt: "Davy de Souza Assunção — Currículo",
};

const main = async () => {
  for (const [locale, content] of Object.entries(CONTENT)) {
    const file = resolve(
      OUT_DIR,
      `davy-de-souza-assuncao-curriculum-${locale}.pdf`
    );

    const pdf = buildPdf(compose(content), TITLES[locale]);
    await writeFile(file, pdf);

    console.log(`${locale}: ${file} (${(pdf.length / 1024).toFixed(1)} KB)`);
  }
};

await main();
