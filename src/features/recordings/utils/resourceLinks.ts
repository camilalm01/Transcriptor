/**
 * Enlaces de recursos de una grabación: validación de lo que escribe la persona.
 * Solo se aceptan enlaces web (http o https); un texto cualquiera, `javascript:` o `data:` se rechaza.
 */

const MAX_URL_LENGTH = 2048;
export const MAX_TITLE_LENGTH = 80;
export const MAX_LINKS_PER_RECORDING = 10;

export type ParsedLink = { ok: true; url: string; host: string } | { ok: false; error: string };

export function parseResourceUrl(input: string): ParsedLink {
  const raw = input.trim();

  if (!raw) return { ok: false, error: "Escribe o pega el enlace." };
  if (/\s/.test(raw)) return { ok: false, error: "El enlace no puede tener espacios." };
  if (raw.length > MAX_URL_LENGTH) return { ok: false, error: "El enlace es demasiado largo." };

  // "www.sitio.com" se completa solo; cualquier otro texto sin http(s):// no es un enlace.
  const candidate = /^https?:\/\//i.test(raw)
    ? raw
    : /^www\./i.test(raw)
      ? `https://${raw}`
      : null;

  if (!candidate) {
    return { ok: false, error: "Solo se aceptan enlaces que empiecen por http:// o https://." };
  }

  let url: URL;

  try {
    url = new URL(candidate);
  } catch {
    return { ok: false, error: "El enlace no es válido." };
  }

  if (url.username || url.password) {
    return { ok: false, error: "El enlace no debe incluir usuario ni contraseña." };
  }

  if (!url.hostname.includes(".")) {
    return { ok: false, error: "El enlace no parece una dirección web completa." };
  }

  return { ok: true, url: url.href, host: url.hostname.replace(/^www\./, "") };
}
