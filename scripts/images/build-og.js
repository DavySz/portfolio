/**
 * Gera o card social (`public/images/og-card.png`), a imagem que aparece
 * quando alguém compartilha davysz.com.
 *
 * O `og:image` era `/images/user.jpeg`: um retrato de 400×400, quadrado, num
 * espaço que todo scraper trata como 1200×630. O LinkedIn, o WhatsApp e o
 * Slack recortavam o que dava e o link do portfólio aparecia como uma foto
 * pessoal, sem nome, sem o que o site faz e sem nada da identidade visual.
 *
 * O card é desenhado com o mesmo material do hero: o gradiente de três camadas
 * de `.experience-fallback-hero`, a malha de pontos de `.hero-grid` e as duas
 * fontes do site. Quem vê o card e depois abre o site vê a mesma peça.
 *
 * ## Por que um navegador
 *
 * A alternativa seria compor a imagem no `sharp`, que o projeto já usa. Só que
 * texto no sharp passa pelo fontconfig, e fontconfig não lê `.woff2` — as duas
 * fontes do site ficariam de fora, que é justamente o ponto do card. Então o
 * HTML é renderizado por um Chrome headless, com as fontes embutidas em
 * base64, e o PNG resultante passa pelo sharp só para ser otimizado.
 *
 * O navegador é procurado nesta ordem: `CHROME_PATH`, um Chrome/Chromium no
 * PATH, e por fim as instalações de Windows (o projeto é desenvolvido no WSL).
 * Quando o binário é o do Windows, os caminhos passam pelo `wslpath`, porque
 * `chrome.exe` não entende `/home/...`.
 *
 * Não roda no build: o card só muda quando a identidade ou o texto mudam, e o
 * PNG versionado é o que o site serve.
 *
 * Uso: yarn images:og
 */
import { execFile } from "node:child_process";
import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import sharp from "sharp";

const run = promisify(execFile);

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const FONTS = resolve(ROOT, "public/fonts");
const OUT = resolve(ROOT, "public/images/og-card.png");
const WORK = resolve(ROOT, "node_modules/.cache/og");

const SIZE = { width: 1200, height: 630 };

/*
 * O texto do card espelha o hero (`src/pages/home/locales/en.json`): em inglês
 * porque o site abre em inglês e o `og:locale` padrão é `en_US`. Mudar o hero
 * sem mudar estas linhas faz o card contar uma história diferente do site.
 */
const COPY = {
  eyebrow: "davysz.com",
  headline: "Frontend architecture for financial products at scale.",
  pillars: "Micro Frontends · BFFs · Shared SDKs · Observability",
  name: "Davy de Souza Assunção",
  role: "Senior Software Engineer",
};

const CHROME_CANDIDATES = [
  "/mnt/c/Program Files/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
];

const exists = async (path) =>
  readFile(path)
    .then(() => true)
    .catch(() => false);

const inPath = async (binary) =>
  run("which", [binary])
    .then(({ stdout }) => stdout.trim())
    .catch(() => null);

const findBrowser = async () => {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;

  for (const binary of ["google-chrome", "chromium", "chromium-browser"]) {
    const found = await inPath(binary);
    if (found) return found;
  }

  for (const candidate of CHROME_CANDIDATES) {
    if (await exists(candidate)) return candidate;
  }

  throw new Error(
    "Nenhum Chrome encontrado. Instale um Chromium ou aponte CHROME_PATH para o binário."
  );
};

/** `chrome.exe` não entende caminho de WSL; o do Linux entende só o dele. */
const toBrowserPath = async (path, browser) => {
  if (!browser.endsWith(".exe")) return path;

  const { stdout } = await run("wslpath", ["-w", path]);
  return stdout.trim();
};

const embedFont = async (file) => {
  const data = await readFile(resolve(FONTS, file));
  return `data:font/woff2;base64,${data.toString("base64")}`;
};

/*
 * Enquadramento do retrato, em fração do lado da imagem original, para o
 * recorte sobreviver a uma troca de resolução do arquivo.
 *
 * `user.jpeg` é um plano aberto com mata ocupando a maior parte do quadro: no
 * card isso vira um retrato de 312px onde o rosto tem menos de 90px, e o card
 * ainda aparece em miniatura no feed. Os valores foram medidos à mão sobre o
 * arquivo atual — trocar a foto pede remedir. `strategy.attention` não serve
 * aqui: a origem é quadrada e o destino também, então não há o que recortar e
 * o sharp devolve a imagem inteira.
 */
const PORTRAIT_CROP = { left: 0.215, top: 0.195, size: 0.6 };

/** O retrato, recortado no rosto. */
const embedPortrait = async () => {
  const file = resolve(ROOT, "public/images/user.jpeg");
  const { width } = await sharp(file).metadata();
  const side = Math.round(width * PORTRAIT_CROP.size);

  const data = await sharp(file)
    .extract({
      left: Math.round(width * PORTRAIT_CROP.left),
      top: Math.round(width * PORTRAIT_CROP.top),
      width: side,
      height: side,
    })
    .resize(640, 640)
    .jpeg({ quality: 92 })
    .toBuffer();

  return `data:image/jpeg;base64,${data.toString("base64")}`;
};

/**
 * O HTML do card.
 *
 * As fontes entram como base64 porque o Chrome trata cada arquivo local como
 * origem opaca: um `@font-face` apontando para outro `file://` é bloqueado por
 * CORS e o card sairia na fonte do sistema, sem aviso nenhum.
 */
const buildHtml = async () => {
  const [grotesk, inter, portrait] = await Promise.all([
    embedFont("space-grotesk-latin-var.woff2"),
    embedFont("inter-latin-var.woff2"),
    embedPortrait(),
  ]);

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: "Space Grotesk";
    font-weight: 500 700;
    src: url("${grotesk}") format("woff2");
  }

  @font-face {
    font-family: "Inter";
    font-weight: 400 700;
    src: url("${inter}") format("woff2");
  }

  * { margin: 0; padding: 0; box-sizing: border-box; }

  body {
    width: ${SIZE.width}px;
    height: ${SIZE.height}px;
    overflow: hidden;
    /* As três camadas de .experience-fallback-hero, na mesma ordem. */
    background:
      radial-gradient(120% 90% at 70% 30%, #7947df55 0%, transparent 55%),
      radial-gradient(90% 80% at 20% 80%, #2a176099 0%, transparent 60%),
      #09080f;
    font-family: "Inter", sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  /* .hero-grid: mesma malha de 28px, mesma opacidade, máscara reposicionada
     para o recorte deste formato. */
  .grid {
    position: absolute;
    inset: 0;
    background-image: radial-gradient(rgb(255 255 255 / 0.09) 1px, transparent 1px);
    background-size: 28px 28px;
    mask-image: radial-gradient(ellipse 75% 85% at 25% 45%, #000 30%, transparent 80%);
  }

  .card {
    position: relative;
    height: 100%;
    display: flex;
    align-items: center;
    gap: 64px;
    padding: 0 76px;
  }

  .text { flex: 1; display: flex; flex-direction: column; gap: 26px; }

  .eyebrow {
    font-size: 20px;
    font-weight: 600;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: #b197e8;
  }

  h1 {
    font-family: "Space Grotesk", sans-serif;
    font-weight: 700;
    font-size: 60px;
    line-height: 1.05;
    letter-spacing: -0.025em;
    color: #f7f5ff;
    max-width: 14ch;
  }

  .pillars { font-size: 21px; line-height: 1.4; color: rgb(255 255 255 / 0.62); }

  .byline {
    display: flex;
    align-items: center;
    gap: 14px;
    padding-top: 22px;
    border-top: 1px solid rgb(255 255 255 / 0.14);
    font-size: 22px;
  }

  .byline .who { font-weight: 600; color: #ffffff; }
  .byline .dot { width: 5px; height: 5px; border-radius: 50%; background: #7947df; }
  .byline .what { color: rgb(255 255 255 / 0.6); }

  .portrait {
    width: 312px;
    height: 312px;
    flex: none;
    border-radius: 28px;
    object-fit: cover;
    border: 3px solid #7947df;
    box-shadow: 0 0 90px rgb(121 71 223 / 0.45);
  }
</style>
</head>
<body>
  <div class="grid"></div>
  <div class="card">
    <div class="text">
      <p class="eyebrow">${COPY.eyebrow}</p>
      <h1>${COPY.headline}</h1>
      <p class="pillars">${COPY.pillars}</p>
      <p class="byline">
        <span class="who">${COPY.name}</span>
        <span class="dot"></span>
        <span class="what">${COPY.role}</span>
      </p>
    </div>
    <img class="portrait" src="${portrait}" alt="" />
  </div>
</body>
</html>`;
};

const main = async () => {
  const browser = await findBrowser();

  await mkdir(WORK, { recursive: true });
  const htmlFile = resolve(WORK, "og-card.html");
  const shotFile = resolve(WORK, "og-card.raw.png");

  await writeFile(htmlFile, await buildHtml());
  await rm(shotFile, { force: true });

  const [htmlArg, shotArg] = await Promise.all([
    toBrowserPath(htmlFile, browser),
    toBrowserPath(shotFile, browser),
  ]);

  await run(browser, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=1",
    `--window-size=${SIZE.width},${SIZE.height}`,
    `--screenshot=${shotArg}`,
    `file:///${htmlArg.replace(/\\/g, "/")}`,
  ]);

  if (!(await exists(shotFile))) {
    throw new Error(
      `O navegador não gerou ${shotFile}. Verifique o binário em ${browser}.`
    );
  }

  const image = sharp(shotFile);
  const { width, height } = await image.metadata();

  if (width !== SIZE.width || height !== SIZE.height) {
    throw new Error(
      `Captura saiu em ${width}×${height}, esperado ${SIZE.width}×${SIZE.height}.`
    );
  }

  await image.png({ compressionLevel: 9, effort: 10 }).toFile(OUT);
  await rm(shotFile, { force: true });

  const { size } = await stat(OUT);
  console.log(`[images:og] ${OUT} (${(size / 1024).toFixed(1)} KB)`);
};

await main();
