/**
 * Dice un texto en voz alta por el altavoz (Web Speech API).
 * Cancela lo que estuviera sonando para que el aviso más reciente no se retrase.
 * Si el navegador no lo soporta, no hace nada: el aviso visible (aria-live) sigue ahí.
 */
export function speak(text: string, lang = "es-ES"): void {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch {
    // sin voces disponibles
  }
}
