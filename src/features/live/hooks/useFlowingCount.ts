/**
 * Texto que FLUYE en vez de aparecer a bloques.
 *
 * La transcripción en vivo llega por fragmentos de 10 s: cada ~10 s, un bloque de ~25 palabras.
 * Mostrarlo de golpe se siente a saltos; aquí las palabras nuevas se van revelando al ritmo del habla
 * (~3 palabras/s), así cada bloque termina de aparecer justo cuando llega el siguiente y se lee como
 * los subtítulos en vivo de la televisión. Si se acumula texto (p. ej. tras reconectar), acelera
 * para ponerse al día en pocos segundos.
 *
 * Devuelve cuántas palabras mostrar. Lo que ya existía al montar se muestra entero (no se anima el
 * historial), y con "reducir movimiento" o sin `enabled` se muestra todo al instante.
 */
import { useEffect, useRef, useState } from "react";

/** Ritmo base: el habla en español va por 150–180 palabras por minuto. */
const BASE_WORDS_PER_SEC = 3;
/** Con atraso acumulado, ponerse al día en este tiempo como mucho. */
const CATCH_UP_SEC = 6;
const TICK_MS = 100;

const reducedMotion = () =>
  typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

export function useFlowingCount(total: number, enabled: boolean): number {
  const [shown, setShown] = useState(total);
  const position = useRef(total); // con decimales: avanza un poco en cada fotograma
  const target = useRef(total);
  useEffect(() => {
    target.current = total;
    if (!enabled || reducedMotion() || total < position.current) {
      // Sin animación, o el texto se reinició (otra clase): mostrar todo tal cual.
      position.current = total;
      setShown(total);
      return;
    }
    if (position.current >= total) return;

    // Temporizador y no requestAnimationFrame: este se detiene del todo en una pestaña en segundo plano
    // y el texto quedaría congelado; el temporizador sigue (el navegador lo frena a 1 vez/s) y al
    // volver se pone al día con CATCH_UP_SEC.
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      const seconds = (now - last) / 1000;
      last = now;
      const pending = target.current - position.current;
      const rate = Math.max(BASE_WORDS_PER_SEC, pending / CATCH_UP_SEC);
      const next = Math.min(target.current, position.current + rate * seconds);
      if (Math.floor(next) !== Math.floor(position.current)) setShown(Math.floor(next));
      position.current = next;
      if (next >= target.current) clearInterval(timer);
    }, TICK_MS);
    return () => clearInterval(timer);
  }, [total, enabled]);

  return enabled ? Math.min(shown, total) : total;
}
