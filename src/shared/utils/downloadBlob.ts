/**
 * Descarga un archivo generado (Blob) usando el título como nombre.
 * El título lo escribe el dueño: se quitan caracteres no válidos en nombres de archivo,
 * de control y de dirección del texto, puntos al inicio/final, y se limita la longitud.
 */
// eslint-disable-next-line no-control-regex
const UNSAFE = /[\u0000-\u001f\u007f\u200e\u200f\u202a-\u202e\u2066-\u2069\\/:*?"<>|]+/g;

export function downloadBlob(blob: Blob, title: string, ext: string): void {
  const name =
    title
      .replace(UNSAFE, "")
      .replace(/^[.\s]+|[.\s]+$/g, "")
      .slice(0, 120) || "grabacion";
  const url = URL.createObjectURL(blob);
  const a = Object.assign(document.createElement("a"), { href: url, download: `${name}.${ext}` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
