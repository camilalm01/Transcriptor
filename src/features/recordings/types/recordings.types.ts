export type RecordingStatus =
  | "RECORDING"
  | "PENDING_UPLOAD"
  | "UPLOADED"
  | "TRANSCRIBING"
  | "TRANSCRIBED"
  | "SUMMARIZING"
  | "READY"
  | "PARTIAL"
  | "FAILED";

export type RecordingVisibility =
  | "PRIVATE"
  | "PUBLISHED";

export type RecordingRole =
  | "OWNER"
  | "MEMBER";

/** Enlace de recursos que el dueño agrega a una grabación terminada. */
export interface RecordingResource {
  id: string;
  title: string;
  url: string;
}

/** Filtro de las listas de grabaciones. */
export type RecordingTab =
  | "published"
  | "draft"
  | "processing";
  
export interface RecordingProgress {
  /** Avance total del procesamiento, de 0 a 100. */
  percent?: number;
  chunksReceived?: number;
  chunksTranscribed?: number;
  chunksFailed?: number;
  expectedChunks?: number | null;
  transcript?: number;
  summary?: number;
}

export interface Recording {
  id: string;
  spaceId: string;
  title: string;
  status: RecordingStatus;
  visibility: RecordingVisibility;
  myRole: RecordingRole;
  durationSec: number;
  createdAt: string;
  updatedAt: string;
  progress?: RecordingProgress;
  keywords?: string[];
  topics?: string[]
  source?: string;
  audioUrl?: string;

  /* Campos que devuelve el backend y usan las pantallas de gestión */
  space?: { id: string; name: string } | null;
  owner?: { id: string; name: string };
  language?: string;
  liveCaptions?: boolean;
  error?: { code: string; message: string } | null;
  hasGaps?: boolean;
  /** Solo dueño, en la papelera. */
  deletedAt?: string | null;
  /** Solo dueño: ids de miembros que NO la ven. */
  hiddenFrom?: string[];
  /** Solo dueño: si el audio original sigue guardado. */
  audioAvailable?: boolean;
  /** Solo dueño: el administrador la ocultó a los miembros. */
  adminDisabled?: boolean;
}

export interface RecordingPageResponse {
  items: Recording[];

  nextCursor: string | null;
}
export interface CreateRecordingResponse {
  id: string;
}

/* ------------------------------------------------------------------ */
/* Transcript                                                         */
/* ------------------------------------------------------------------ */

export interface TranscriptSegment {
  start: number;

  end: number;

  speaker?: string;

  text: string;
}

export interface TranscriptResponse {
  id?: string;

  /** "edited" si el dueño la corrigió; "original" es la de la IA. */
  version?: "original" | "edited";

  wordCount?: number;

  text?: string;

  segments: TranscriptSegment[];
}

/* ------------------------------------------------------------------ */
/* Summary                                                            */
/* ------------------------------------------------------------------ */

export interface SummaryTopic {
  nombre: string;
  puntosClave: string[];
  minutoAprox?: string;
}

export interface SummaryDefinition {
  termino: string;
  definicion: string;
}

export interface SummaryTask {
  descripcion: string;
  fecha?: string | null;
}

export interface SummaryContent {
  titulo: string;
  resumenGeneral: string;
  temas: SummaryTopic[];
  definiciones: SummaryDefinition[];
  tareasYFechas: SummaryTask[];
  preguntasDeRepaso: string[];
  palabrasClave: string[];
}

export interface SummaryResponse {
  version: number;
  source: string;
  basedOn: string;
  createdAt: string;
  content: SummaryContent;
}

export interface SummaryVersion {
  version: number;
  source: "AI" | "EDITED";
  basedOn: "original" | "edited";
  isCurrent: boolean;
  createdAt: string;
  model?: string;
}

/* ------------------------------------------------------------------ */
/* Audio original (solo dueño)                                        */
/* ------------------------------------------------------------------ */

export interface AudioPart {
  seq: number | null;
  /** Ruta relativa a la API (con un token de audio de 10 min). */
  url: string;
  mimeType: string;
  startSec: number;
  durationSec: number;
}

export interface AudioParts {
  expiresAt: string;
  parts: AudioPart[];
}

/* ------------------------------------------------------------------ */
/* Exportación                                                        */
/* ------------------------------------------------------------------ */

export type ExportFormat = "pdf" | "txt" | "srt" | "vtt";

export type ExportContent = "summary" | "transcript" | "both";

/* ------------------------------------------------------------------ */
/* Cambios que puede hacer el dueño                                   */
/* ------------------------------------------------------------------ */

export interface UpdateRecordingData {
  title?: string;
  spaceId?: string | null;
  visibility?: RecordingVisibility;
  liveCaptions?: boolean;
}

export interface UploadRecordingData {
  title: string;
  spaceId?: string;
  language?: string;
}

/* ------------------------------------------------------------------ */
/* Recursos complementarios                                           */
/* ------------------------------------------------------------------ */

export interface RecordingResource {
  id: string;
  title: string;
  url: string;
}

/* ------------------------------------------------------------------ */
/* Filtros                                                            */
/* ------------------------------------------------------------------ */

export interface RecordingsFilter {
  spaceId?: string;
  status?: RecordingStatus;
  visibility?: RecordingVisibility;
  q?: string;
}