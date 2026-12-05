import { describe, expect, it, vi } from "vitest";
import { detectQuality } from "./quality";

/**
 * Um navegador falso só com o que `detectQuality` lê.
 *
 * `detectQuality` decide se o three.js é baixado: um tier errado aqui é
 * 244 kB a mais no Android de entrada, ou a cena sumindo no desktop.
 */
const navegador = ({
  reducedMotion = false,
  coarse = false,
  saveData = false,
  deviceMemory,
  devicePixelRatio = 1,
}: {
  reducedMotion?: boolean;
  coarse?: boolean;
  saveData?: boolean;
  deviceMemory?: number;
  devicePixelRatio?: number;
} = {}) => {
  vi.stubGlobal("window", {
    devicePixelRatio,
    matchMedia: (query: string) => ({
      matches:
        (query.includes("prefers-reduced-motion") && reducedMotion) ||
        (query.includes("pointer: coarse") && coarse),
    }),
  });
  vi.stubGlobal("navigator", { deviceMemory, connection: { saveData } });
};

describe("detectQuality", () => {
  it("desktop comum: tier high, animado", () => {
    navegador({ devicePixelRatio: 1.5 });

    expect(detectQuality()).toEqual({ tier: "high", animate: true, pixelRatio: 1.5 });
  });

  it("limita a densidade de pixels a 2", () => {
    navegador({ devicePixelRatio: 3 });

    expect(detectQuality().pixelRatio).toBe(2);
  });

  // O tier "off" nunca baixa three.js.
  it("economia de dados desliga a cena", () => {
    navegador({ saveData: true, devicePixelRatio: 2 });

    expect(detectQuality().tier).toBe("off");
  });

  it("toque cai no tier low", () => {
    navegador({ coarse: true, devicePixelRatio: 3 });

    expect(detectQuality()).toEqual({ tier: "low", animate: true, pixelRatio: 1 });
  });

  it.each([
    [4, "low"],
    [2, "low"],
    [8, "high"],
  ])("memória de %i GB: tier %s", (deviceMemory, tier) => {
    navegador({ deviceMemory });

    expect(detectQuality().tier).toBe(tier);
  });

  it("reduced motion mantém o tier e só desliga a animação", () => {
    navegador({ reducedMotion: true });

    expect(detectQuality()).toMatchObject({ tier: "high", animate: false });
  });

  it("sem window (pré-render), é off", () => {
    vi.stubGlobal("window", undefined);

    expect(detectQuality()).toEqual({ tier: "off", animate: false, pixelRatio: 1 });
  });
});
