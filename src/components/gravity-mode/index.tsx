import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import {
  isGravityAvailable,
  listenForKonami,
  setGravityActive,
} from "../../physics/gravity-mode";
import { useGravityMode } from "../../hooks/useGravityMode/use-gravity-mode";
import type { GravityWorld } from "../../physics/gravity-world";

/**
 * Orquestra o easter egg: escuta o Konami e carrega a física só na ativação.
 *
 * Também desenha o botão de sair, enquanto o modo está ativo. Ele morava no
 * rodapé e virava `fixed` na ativação, mas `fixed` dentro de um ancestral com
 * `transform` passa a ser relativo a esse ancestral: o contêiner dele caía como
 * bloco e levava o botão junto, às vezes para fora da tela — e a pessoa ficava
 * sem saída. Aqui ele é filho do template, fora de qualquer bloco que cai, e
 * existe em qualquer rota (o Konami também liga o modo dentro dos artigos,
 * onde não há rodapé da home).
 *
 * Os gatilhos (link do rodapé, item do menu mobile, Konami) só ligam; sair é
 * sempre por aqui ou pelo Esc.
 */
export const GravityMode: React.FC = () => {
  const { t } = useTranslation("component");
  const { active } = useGravityMode();
  const exitRef = useRef<HTMLButtonElement>(null);
  const worldRef = useRef<GravityWorld | null>(null);
  const restoreFocusRef = useRef<HTMLElement | null>(null);
  /**
   * Desmontar a sessão anterior leva 450ms (a animação de volta). Ligar de
   * novo antes disso fazia a sessão velha apagar os estilos que a nova tinha
   * acabado de escrever, e a página ficava "ativa" sem cair. Esta promessa
   * encadeia as sessões: a nova só começa quando a anterior terminou.
   */
  const teardownRef = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    if (!isGravityAvailable()) return;
    return listenForKonami(() => setGravityActive(true));
  }, []);

  useEffect(() => {
    if (!active) return;

    restoreFocusRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    let cancelled = false;

    // Quem ligou pelo teclado precisa achar a saída sem caçar com Tab.
    exitRef.current?.focus();

    const start = async () => {
      await teardownRef.current;
      if (cancelled) return;

      // O Rapier entra aqui e só aqui: quem nunca ativa não baixa o WASM.
      const { startGravity } = await import("../../physics/gravity-world");
      if (cancelled) return;

      const world = await startGravity();
      if (cancelled) {
        await world?.dispose();
        return;
      }

      // Nada visível para derrubar: desliga em vez de ficar num estado ativo
      // que não faz nada e ainda prende o scroll.
      if (!world) {
        setGravityActive(false);
        return;
      }

      worldRef.current = world;
    };

    void start();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGravityActive(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      cancelled = true;
      window.removeEventListener("keydown", onKeyDown);

      const world = worldRef.current;
      worldRef.current = null;

      teardownRef.current = (world?.dispose() ?? Promise.resolve()).then(() => {
        restoreFocusRef.current?.focus();
        restoreFocusRef.current = null;
      });
    };
  }, [active]);

  if (!active) return null;

  return (
    <button
      ref={exitRef}
      type="button"
      onClick={() => setGravityActive(false)}
      data-no-physics
      className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 whitespace-nowrap rounded-full bg-primary-500 px-7 py-3
                 font-sans text-body-md font-semibold text-white shadow-primary transition-colors duration-200 hover:bg-primary-600
                 focus:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-page"
    >
      {t("gravity.disable")}
    </button>
  );
};
