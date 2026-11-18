import type { RecordingStatus } from "../../features/recordings/types/recordings.types";

export const DAY_MS = 86_400_000;

/** Días que el backend guarda la papelera y el audio original antes de borrarlos solo. */
export const RETENTION_DAYS = 30;

/** Cuándo se borra solo algo que empezó a contar en `iso`. */
export function retentionEnd(iso: string): Date {
  return new Date(new Date(iso).getTime() + RETENTION_DAYS * DAY_MS);
}

export function formatDuration(sec: number): string {
  const min = Math.round(sec / 60);
  if (min < 1) return `${Math.max(0, Math.round(sec))} s`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h} h${m ? ` ${m} min` : ""}` : `${m} min`;
}

export const formatMinutes = (min: number) => formatDuration(min * 60);

/** 125.4 → "00:02:05" */
export function clock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return [Math.floor(s / 3600), Math.floor((s % 3600) / 60), s % 60]
    .map((n) => String(n).padStart(2, "0"))
    .join(":");
}

/** "01:02:05" → 3725 (lo inverso de clock). */
export const hmsToSec = (hms: string): number =>
  hms
    .split(":")
    .map(Number)
    .reduce((acc, n) => acc * 60 + (n || 0), 0);

const minsSince = (iso: string) =>
  Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000));

/** "ahora", "hace 5 min", "hace 2 h", "hace 3 días". */
export function timeAgo(iso: string): string {
  const min = minsSince(iso);
  if (min < 2) return "ahora";
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const d = Math.round(h / 24);
  return `hace ${d} ${d === 1 ? "día" : "días"}`;
}

/** "Mozilla/5.0 (Windows NT 10.0…) Chrome/…" → "Chrome en Windows" (aproximado, solo para mostrar). */
export function deviceName(ua: string): { label: string; mobile: boolean } {
  if (!ua) return { label: "Dispositivo desconocido", mobile: false };
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Firefox\//.test(ua)
      ? "Firefox"
      : /Chrome\//.test(ua)
        ? "Chrome"
        : /Safari\//.test(ua)
          ? "Safari"
          : "Navegador";
  const os = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Mac OS X/.test(ua)
            ? "macOS"
            : /Linux/.test(ua)
              ? "Linux"
              : "";
  return {
    label: os ? `${browser} en ${os}` : browser,
    mobile: /iPhone|Android|Mobile/.test(ua),
  };
}

/** Estados con transcripción lista para exportar (PDF, TXT, subtítulos). */
const EXPORTABLE: RecordingStatus[] = ["READY", "TRANSCRIBED", "PARTIAL", "SUMMARIZING"];
export const isExportable = (status: RecordingStatus) => EXPORTABLE.includes(status);

/** Estados en los que la grabación todavía se está procesando. */
const PROCESSING: RecordingStatus[] = [
  "RECORDING",
  "PENDING_UPLOAD",
  "UPLOADED",
  "TRANSCRIBING",
  "TRANSCRIBED",
  "SUMMARIZING",
];
export const isProcessing = (status: RecordingStatus) => PROCESSING.includes(status);
