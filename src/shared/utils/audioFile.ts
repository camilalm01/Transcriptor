/**
 * Revisión de un archivo de audio ANTES de subirlo, con las mismas reglas que el backend:
 * se miran sus primeros bytes, no la extensión, así un PDF renombrado a .mp3 se rechaza al
 * elegirlo y no después de subir megas para nada. El backend vuelve a comprobarlo: esto es
 * solo para avisar antes.
 */

export const MAX_DURATION_SEC = 2 * 60 * 60;

export const AUDIO_FORMATS_TEXT = "MP3, M4A, WAV, WebM, OGG o FLAC";

export type AudioFormat = "webm" | "ogg" | "wav" | "mp3" | "mp4" | "flac";

/** Detecta el formato por los 12 primeros bytes (igual que el backend). */
export function detectAudioFormat(b: Uint8Array): AudioFormat | null {
  if (b.length < 4) return null;

  const ascii = (start: number, end: number) =>
    String.fromCharCode(...b.subarray(start, end));

  if (b[0] === 0x1a && b[1] === 0x45 && b[2] === 0xdf && b[3] === 0xa3) return "webm";
  if (ascii(0, 4) === "OggS") return "ogg";
  if (ascii(0, 4) === "fLaC") return "flac";
  if (ascii(0, 4) === "RIFF" && b.length >= 12 && ascii(8, 12) === "WAVE") return "wav";
  if (ascii(0, 3) === "ID3") return "mp3";
  if (b[0] === 0xff && (b[1] & 0xe0) === 0xe0) return "mp3";
  if (b.length >= 8 && ascii(4, 8) === "ftyp") return "mp4";

  return null;
}

export type AudioCheck =
  | { ok: true; format: AudioFormat; durationSec: number | null }
  | { ok: false; reason: string };

/** Revisa tamaño, formato real y duración (si el navegador sabe abrirlo). */
export async function checkAudioFile(
  file: File,
  maxBytes: number
): Promise<AudioCheck> {
  if (file.size === 0) {
    return { ok: false, reason: `«${file.name}» está vacío.` };
  }

  if (file.size > maxBytes) {
    const mb = Math.round(file.size / 1024 / 1024);
    const maxMb = Math.round(maxBytes / 1024 / 1024);

    return {
      ok: false,
      reason: `«${file.name}» pesa ${mb} MB y el máximo es ${maxMb} MB. Si es WAV o FLAC, expórtalo como MP3 o M4A: 2 horas caben en unos 115 MB.`,
    };
  }

  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const format = detectAudioFormat(head);

  if (!format) {
    return {
      ok: false,
      reason: `«${file.name}» no es un archivo de audio admitido. Sube un ${AUDIO_FORMATS_TEXT}.`,
    };
  }

  const durationSec = await readDuration(file);

  if (durationSec !== null && durationSec > MAX_DURATION_SEC) {
    return {
      ok: false,
      reason: `«${file.name}» dura más de 2 horas, que es el máximo. Divídelo en partes y súbelas por separado.`,
    };
  }

  return { ok: true, format, durationSec };
}

/** Duración según el navegador (null si no puede leerla: el backend la mide de todos modos). */
function readDuration(file: File, timeoutMs = 4000): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();

    const finish = (value: number | null) => {
      clearTimeout(timer);
      audio.removeAttribute("src");
      URL.revokeObjectURL(url);
      resolve(value);
    };

    const timer = setTimeout(() => finish(null), timeoutMs);

    audio.preload = "metadata";
    audio.onloadedmetadata = () =>
      finish(
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : null
      );
    audio.onerror = () => finish(null);
    audio.src = url;
  });
}
