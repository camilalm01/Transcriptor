/**
 * Texto corrido de la transcripción.
 *
 * El backend exporta el TXT con un tiempo delante de cada frase ("[00:01:05] Hola…"). Aquí se
 * quitan esos tiempos y las frases se unen en párrafos, para poder leer o copiar el texto de
 * una vez. El resumen (si lo hay) queda tal cual.
 */

const TIMESTAMP = /^\[\d{1,2}(?::\d{2}){1,2}\]\s*/;
const HEADING = "TRANSCRIPCIÓN";
/** Frases por párrafo: separa el texto largo sin depender de los tiempos. */
const SENTENCES_PER_PARAGRAPH = 5;

function toParagraphs(lines: string[]): string {
  const sentences = lines.map((line) => line.replace(TIMESTAMP, "").trim()).filter(Boolean);
  const paragraphs: string[] = [];

  for (let i = 0; i < sentences.length; i += SENTENCES_PER_PARAGRAPH) {
    paragraphs.push(sentences.slice(i, i + SENTENCES_PER_PARAGRAPH).join(" "));
  }

  return paragraphs.join("\n\n");
}

export function toPlainTranscriptText(text: string): string {
  const at = text.indexOf(HEADING);

  // Solo transcripción (sin encabezado) o transcripción tras el resumen.
  const head = at === -1 ? "" : text.slice(0, at + HEADING.length);
  const body = at === -1 ? text : text.slice(at + HEADING.length);

  const transcript = toParagraphs(body.split(/\r?\n/));

  return head ? `${head}\n\n${transcript}\n` : `${transcript}\n`;
}
