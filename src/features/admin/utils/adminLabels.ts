import type { QueueCounts } from "../types/admin.types";

export const QUEUE_INFO: Record<string, { label: string; detail: string }> = {
  "audio-normalize": {
    label: "Preparación de audio",
    detail: "Convierte y une los fragmentos (ffmpeg)",
  },
  "transcribe-chunk": {
    label: "Transcripción",
    detail: "Whisper en el worker con GPU",
  },
  "transcription-result": {
    label: "Resultados",
    detail: "Guarda el texto transcrito y avisa en vivo",
  },
  summarize: {
    label: "Resúmenes",
    detail: "Resumen con IA al terminar la transcripción",
  },
};

export const queueLabel = (name: string) => QUEUE_INFO[name]?.label ?? name;

/** Pendientes (en espera + activos + programados) y fallidos, sumando todas las colas. */
export function queueTotals(queues: Record<string, QueueCounts>) {
  let pending = 0;
  let failed = 0;
  let active = 0;

  for (const q of Object.values(queues)) {
    pending += q.waiting + q.active + q.delayed + q.prioritized;
    active += q.active;
    failed += q.failed;
  }

  return { pending, failed, active };
}

export type Tone = "blue" | "red" | "orange" | "green" | "gray" | "purple";

/** Nombre legible y color de cada acción registrada (backend: AuditAction). */
export const AUDIT_ACTIONS: Record<
  string,
  { label: string; tone: Tone; group: "admin" | "security" | "account" | "content" }
> = {
  ADMIN_CONTENT_ACCESS: { label: "Acceso al contenido", tone: "red", group: "admin" },
  USER_SUSPENDED: { label: "Usuario suspendido", tone: "red", group: "admin" },
  USER_REACTIVATED: { label: "Usuario reactivado", tone: "green", group: "admin" },
  QUOTA_CHANGED: { label: "Cuota cambiada", tone: "blue", group: "admin" },
  ADMIN_SESSIONS_REVOKED: {
    label: "Sesiones cerradas por el admin",
    tone: "orange",
    group: "admin",
  },
  SPACE_DISABLED: { label: "Espacio desactivado", tone: "red", group: "admin" },
  SPACE_ENABLED: { label: "Espacio reactivado", tone: "green", group: "admin" },
  RECORDING_DISABLED: { label: "Grabación desactivada", tone: "red", group: "admin" },
  RECORDING_ENABLED: { label: "Grabación reactivada", tone: "green", group: "admin" },
  QUEUE_RETRY: { label: "Trabajos reintentados", tone: "blue", group: "admin" },
  QUEUE_DISCARD: { label: "Trabajos descartados", tone: "orange", group: "admin" },
  ADMIN_SEEDED: { label: "Superadmin creado", tone: "purple", group: "admin" },
  MFA_ENABLED: { label: "Verificación en dos pasos activada", tone: "green", group: "security" },
  MFA_FAILED: { label: "Código de verificación incorrecto", tone: "orange", group: "security" },
  LOGIN_SUCCESS: { label: "Inicio de sesión", tone: "gray", group: "security" },
  LOGIN_FAILED: { label: "Inicio de sesión fallido", tone: "orange", group: "security" },
  ACCOUNT_LOCKED: { label: "Cuenta bloqueada temporalmente", tone: "red", group: "security" },
  REFRESH_REUSE_DETECTED: { label: "Posible robo de sesión", tone: "red", group: "security" },
  SESSIONS_REVOKED: { label: "Cerró sus otras sesiones", tone: "gray", group: "security" },
  PASSWORD_RESET_REQUESTED: {
    label: "Pidió restablecer la contraseña",
    tone: "gray",
    group: "security",
  },
  PASSWORD_RESET: { label: "Contraseña restablecida", tone: "orange", group: "security" },
  PASSWORD_CHANGED: { label: "Contraseña cambiada", tone: "gray", group: "security" },
  USER_REGISTERED: { label: "Cuenta creada", tone: "blue", group: "account" },
  EMAIL_VERIFIED: { label: "Correo verificado", tone: "green", group: "account" },
  ACCOUNT_DELETED: { label: "Cuenta eliminada", tone: "red", group: "account" },
  SPACE_DELETED: { label: "Espacio eliminado", tone: "red", group: "content" },
  INVITE_ROTATED: { label: "Código de invitación renovado", tone: "gray", group: "content" },
  RECORDING_ASSEMBLY_FAILED: { label: "Fallo al unir el audio", tone: "red", group: "content" },
};

export const auditLabel = (action: string) => AUDIT_ACTIONS[action]?.label ?? action;

export const TARGET_LABEL: Record<string, string> = {
  User: "Usuario",
  Space: "Espacio",
  Recording: "Grabación",
  AuthSession: "Sesión",
  Queue: "Cola",
};

/** Cómo se llama un objetivo que ya no existe. */
export const TARGET_GONE: Record<string, string> = {
  User: "Usuario eliminado",
  Space: "Espacio eliminado",
  Recording: "Grabación eliminada",
};

export const ROLE_LABEL: Record<string, string> = {
  SUPERADMIN: "Superadmin",
  USER: "Usuario",
  ANONYMOUS: "Anónimo",
  SYSTEM: "Sistema",
};

const nf = new Intl.NumberFormat("es-EC");
export const fmtNumber = (n: number) => nf.format(n);
export const fmtDecimal = (n: number, digits = 1) =>
  n.toLocaleString("es-EC", { maximumFractionDigits: digits });
export const fmtUsd = (n: number) =>
  n.toLocaleString("es-EC", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n < 1 ? 4 : 2,
  });
export const fmtPct = (n: number) => `${n.toLocaleString("es-EC", { maximumFractionDigits: 1 })} %`;
export const sum = (values: Record<string, number | undefined>) =>
  Object.values(values).reduce<number>((a, b) => a + (b ?? 0), 0);

/** 1 → "1 trabajo", 3 → "3 trabajos". */
export const plural = (n: number, one: string, many: string) =>
  `${fmtNumber(n)} ${n === 1 ? one : many}`;

export const formatDay = (iso: string) =>
  new Date(iso).toLocaleDateString("es", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

/** Estado de una grabación visto por el admin (sin "publicada / por publicar": eso es del dueño). */
export const STATUS_TAG: Record<string, { label: string; tone: Tone }> = {
  READY: { label: "Lista", tone: "green" },
  RECORDING: { label: "En vivo", tone: "blue" },
  PENDING_UPLOAD: { label: "Subiendo", tone: "orange" },
  UPLOADED: { label: "Subida", tone: "orange" },
  TRANSCRIBING: { label: "Transcribiendo", tone: "orange" },
  TRANSCRIBED: { label: "Transcrita", tone: "orange" },
  SUMMARIZING: { label: "Generando resumen", tone: "orange" },
  PARTIAL: { label: "Parcial", tone: "orange" },
  FAILED: { label: "Fallida", tone: "red" },
};

export const errorText = (e: unknown) =>
  e instanceof Error ? e.message : "Ocurrió un error inesperado.";
