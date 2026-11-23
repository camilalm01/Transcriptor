import type { RecordingResource } from "../types/recordings.types";
import { MAX_LINKS_PER_RECORDING } from "../utils/resourceLinks";

/**
 * Almacén de los enlaces de recursos.
 *
 * El backend todavía no tiene dónde guardarlos, así que viven en este navegador
 * (localStorage). Es un "store externo" para `useSyncExternalStore`: todos los componentes
 * que muestran los enlaces de una grabación se actualizan al instante (y entre pestañas).
 */

const STORAGE_KEY = "recording-resources";
const EMPTY: RecordingResource[] = [];

type Snapshot = Record<string, RecordingResource[]>;

let cache: Snapshot | null = null;
const listeners = new Set<() => void>();

function isResource(value: unknown): value is RecordingResource {
  if (typeof value !== "object" || value === null) return false;

  const item = value as Record<string, unknown>;

  return (
    typeof item.id === "string" &&
    typeof item.title === "string" &&
    typeof item.url === "string"
  );
}

function read(): Snapshot {
  if (cache) return cache;

  const parsed: Snapshot = {};

  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}") as Record<string, unknown>;

    for (const [recordingId, items] of Object.entries(stored)) {
      if (Array.isArray(items)) parsed[recordingId] = items.filter(isResource);
    }
  } catch {
    // almacenamiento dañado o bloqueado: se parte de cero
  }

  cache = parsed;
  return cache;
}

function write(next: Snapshot) {
  cache = next;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // sin almacenamiento disponible (modo privado): los enlaces duran mientras la pestaña esté abierta
  }

  listeners.forEach((listener) => listener());
}

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const resourceLinksStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);

    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        cache = null;
        listener();
      }
    };

    window.addEventListener("storage", onStorage);

    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  },

  /** Se llama al cerrar sesión: los enlaces no deben quedar para la siguiente persona del equipo. */
  clear() {
    cache = {};

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // sin almacenamiento disponible
    }

    listeners.forEach((listener) => listener());
  },

  get(recordingId: string): RecordingResource[] {
    return read()[recordingId] ?? EMPTY;
  },

  /** Devuelve un mensaje de error si no se pudo agregar, o null si salió bien. */
  add(recordingId: string, title: string, url: string): string | null {
    const current = this.get(recordingId);

    if (current.length >= MAX_LINKS_PER_RECORDING) {
      return `Puedes guardar hasta ${MAX_LINKS_PER_RECORDING} enlaces por grabación.`;
    }

    if (current.some((item) => item.url === url)) {
      return "Ese enlace ya está en la lista.";
    }

    write({ ...read(), [recordingId]: [...current, { id: newId(), title, url }] });
    return null;
  },

  remove(recordingId: string, resourceId: string) {
    const next = this.get(recordingId).filter((item) => item.id !== resourceId);

    write({ ...read(), [recordingId]: next });
  },
};
