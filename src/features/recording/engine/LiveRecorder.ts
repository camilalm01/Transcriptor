/**
 * Motor de la grabación en vivo.
 *
 * Es una clase normal de TypeScript, fuera de React, porque la grabación debe
 * seguir aunque el usuario cambie de pantalla. React solo se "suscribe" a su
 * estado (ver hooks/useRecording.ts).
 *
 * Cómo funciona:
 * 1. Pide el micrófono y recién entonces crea la grabación (POST /recordings).
 * 2. Cada `chunkSeconds` DETIENE y vuelve a INICIAR el MediaRecorder sobre el mismo
 *    micrófono: cada fragmento es un WebM/Ogg completo (con cabecera) que el backend
 *    puede transcribir solo.
 * 3. Los fragmentos entran a una cola que se sube EN ORDEN (PUT /chunks/:seq). Si falla
 *    la red reintenta el MISMO fragmento con espera creciente (1, 2, 4… hasta 30 s).
 *    Reenviar es seguro: el backend responde `duplicate: true`.
 * 4. Pausa: corta el fragmento actual y deja de grabar (el micrófono sigue abierto para
 *    continuar al instante). Continuar abre un fragmento nuevo.
 * 5. Detener: corta el último fragmento, espera a que la cola se vacíe y llama a
 *    POST /finish { lastSeq } (con reintentos).
 */
import { markDiscarded } from "./discardedRecordings";
import { ApiError } from "../../../api/client";
import { recordingsService } from "../../recordings/services/recordingsService";
import { recordingService } from "../services/recordingService";

type Phase = "idle" | "starting" | "recording" | "paused" | "finishing" | "finished" | "error";

interface RecorderState {
  phase: Phase;
  recordingId: string | null;
  /** Fragmentos grabados y fragmentos aún sin subir. */
  chunksRecorded: number;
  pendingChunks: number;
  /** Hay fragmentos esperando por un problema de red. */
  retrying: boolean;
  online: boolean;
  /** Últimos niveles del micrófono (0–1) para dibujar la onda. */
  levels: number[];
  /** Error que impide seguir (no se pudo empezar, el servidor la cerró…). */
  error: string | null;
  /** Aviso que no detiene la grabación (un fragmento descartado, p. ej.). */
  warning: string | null;
}

const BARS = 24;
const MIME_CANDIDATES = ["audio/webm;codecs=opus", "audio/ogg;codecs=opus", "audio/webm"];
/** El servidor ya cerró la grabación: seguir enviando no sirve. */
const CLOSED_CODES = new Set(["MAX_DURATION_REACHED", "RECORDING_NOT_ACTIVE"]);

const INITIAL: RecorderState = {
  phase: "idle",
  recordingId: null,
  chunksRecorded: 0,
  pendingChunks: 0,
  retrying: false,
  online: typeof navigator === "undefined" ? true : navigator.onLine,
  levels: [],
  error: null,
  warning: null,
};

const sleep = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

function pickMimeType(): string {
  const found =
    typeof MediaRecorder !== "undefined" &&
    MIME_CANDIDATES.find((t) => MediaRecorder.isTypeSupported(t));
  if (!found) {
    throw new Error("Este navegador no puede grabar en WebM u Ogg. Usa Chrome, Edge o Firefox.");
  }
  return found;
}

function micErrorMessage(e: unknown): string {
  const name = e instanceof DOMException ? e.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "No diste permiso para usar el micrófono. Actívalo en el candado de la barra de direcciones.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "El micrófono está siendo usado por otra aplicación.";
  }
  return "No se encontró un micrófono disponible.";
}

interface StartOptions {
  spaceId?: string;
  title: string;
  language?: string;
  liveCaptions?: boolean;
}

class LiveRecorder {
  private state: RecorderState = INITIAL;
  private listeners = new Set<() => void>();

  private stream: MediaStream | null = null;
  private recorder: MediaRecorder | null = null;
  private mimeType = "";
  private chunkMs = 10_000;
  private maxChunks = 720;
  private limitedByQuota = false;

  /** Número del próximo fragmento. */
  private seq = 0;
  /** Último fragmento subido con éxito: el cierre se informa con él. */
  private lastUploadedSeq = -1;
  private queue: { seq: number; blob: Blob }[] = [];
  private pumping = false;
  private drained: (() => void) | null = null;
  private rotateTimer: number | undefined;
  /** Sube en cada reset/abort: un pump() o stop() viejo se detiene al verlo cambiar. */
  private generation = 0;
  private serverClosed = false;

  // Cronómetro: milisegundos ya acumulados + desde cuándo corre el tramo actual.
  private elapsedBefore = 0;
  private segmentStartedAt: number | null = null;

  private audioCtx: AudioContext | null = null;
  private levelTimer: number | undefined;
  private wakeLock: WakeLockSentinel | null = null;

  constructor() {
    if (typeof window === "undefined") return;

    window.addEventListener("online", () => {
      this.set({ online: true });
      void this.pump();
    });
    window.addEventListener("offline", () => this.set({ online: false }));

    // La pantalla bloqueada suelta el wake lock: se vuelve a pedir al regresar.
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible" && this.state.phase === "recording") {
        void this.keepScreenOn();
      }
    });
  }

  /* ---------- Suscripción para React (useSyncExternalStore) ---------- */

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getState = () => this.state;

  private set(patch: Partial<RecorderState>) {
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn());
  }

  get isActive() {
    return ["starting", "recording", "paused", "finishing"].includes(this.state.phase);
  }

  /** Segundos grabados (sin contar las pausas). */
  elapsedSeconds(): number {
    const running = this.segmentStartedAt ? Date.now() - this.segmentStartedAt : 0;
    return Math.floor((this.elapsedBefore + running) / 1000);
  }

  /* ---------- Empezar ---------- */

  async start(opts: StartOptions): Promise<string> {
    if (this.isActive) throw new Error("Ya hay una grabación en curso.");
    this.reset();
    this.set({ phase: "starting" });

    try {
      this.mimeType = pickMimeType();

      // El navegador solo ofrece el micrófono en contextos seguros: https o localhost.
      if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          "El micrófono requiere HTTPS o localhost. Si abriste la app con la IP de tu computadora, no está disponible.",
        );
      }

      // 1) Micrófono primero: sin permiso no se crea nada en el servidor.
      try {
        this.stream = await navigator.mediaDevices.getUserMedia({
          audio: { echoCancellation: true, noiseSuppression: true },
        });
      } catch (e) {
        throw new Error(micErrorMessage(e));
      }

      // 2) Crear la grabación en el backend.
      const res = await recordingService.startRecording({
        spaceId: opts.spaceId,
        title: opts.title,
        language: opts.language,
        consent: true,
        liveCaptions: opts.liveCaptions ?? true,
      });

      // La app ya no tiene "Por publicar": toda grabación de una reunión queda visible para sus
      // miembros desde que empieza (así reciben el texto en vivo y, después, la transcripción).
      if (opts.spaceId) {
        void recordingsService
          .updateRecording(res.recording.id, { visibility: "PUBLISHED" })
          .catch(() =>
            this.set({
              warning: "No se pudo compartir la grabación con los miembros de la reunión.",
            }),
          );
      }

      this.chunkMs = res.chunkSeconds * 1000;
      this.maxChunks = res.maxChunks;
      this.limitedByQuota = Boolean(res.limitedByQuota);

      // 3) Empezar a cortar fragmentos.
      this.set({ recordingId: res.recording.id });
      this.startSegment();
      this.startLevelMeter();
      void this.keepScreenOn();
      this.set({ phase: "recording" });

      return res.recording.id;
    } catch (e) {
      this.releaseMic();
      this.set({
        phase: "error",
        error: e instanceof Error ? e.message : "No se pudo empezar a grabar.",
      });
      throw e;
    }
  }

  /** Abre un fragmento nuevo y programa su cierre en `chunkMs`. */
  private startSegment() {
    if (!this.stream) return;

    const parts: Blob[] = [];
    const seq = this.seq++;
    const recorder = new MediaRecorder(this.stream, {
      mimeType: this.mimeType,
      audioBitsPerSecond: 32_000,
    });

    recorder.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };

    recorder.onerror = () =>
      this.set({ warning: "Hubo un problema al capturar el audio del micrófono." });

    recorder.onstop = () => {
      const blob = new Blob(parts, { type: this.mimeType.split(";")[0] });

      // Si el servidor ya cerró la grabación, el último trozo se descarta.
      if (blob.size > 0 && !this.serverClosed) {
        this.queue.push({ seq, blob });
        this.set({
          chunksRecorded: this.state.chunksRecorded + 1,
          pendingChunks: this.queue.length,
        });
        void this.pump();
      }
    };

    recorder.start();
    this.recorder = recorder;
    // La rotación de fragmentos no reinicia el cronómetro: solo se fija al abrir tras una pausa/inicio.
    this.segmentStartedAt ??= Date.now();

    window.clearTimeout(this.rotateTimer);
    this.rotateTimer = window.setTimeout(() => this.rotate(), this.chunkMs);
  }

  /** Cada `chunkMs`: cierra el fragmento actual y abre uno nuevo. */
  private rotate() {
    if (this.state.phase !== "recording") return;

    if (this.seq >= this.maxChunks) {
      // Límite de 2 h o de la cuota: el backend no aceptaría más fragmentos.
      this.set({
        warning: this.limitedByQuota
          ? "Se acabó tu cuota de transcripción del mes: la grabación se detuvo sola."
          : "Se alcanzó el máximo de 2 horas: la grabación se detuvo sola.",
      });
      void this.stop();
      return;
    }

    this.recorder?.stop();
    this.startSegment();
  }

  /** Detiene el fragmento en curso (si lo hay) y espera a que quede en la cola. */
  private closeSegment(): Promise<void> {
    window.clearTimeout(this.rotateTimer);

    if (this.segmentStartedAt) {
      this.elapsedBefore += Date.now() - this.segmentStartedAt;
      this.segmentStartedAt = null;
    }

    const rec = this.recorder;
    this.recorder = null;
    if (!rec || rec.state === "inactive") return Promise.resolve();

    return new Promise<void>((resolve) => {
      // setTimeout(0): el onstop que encola el fragmento corre antes de resolver.
      rec.addEventListener("stop", () => window.setTimeout(resolve, 0), { once: true });
      rec.stop();
    });
  }

  /* ---------- Pausa ---------- */

  async pause() {
    if (this.state.phase !== "recording") return;
    // Se marca antes de esperar: un doble toque no abre dos veces el cierre.
    this.set({ phase: "paused" });
    await this.closeSegment();
  }

  resume() {
    if (this.state.phase !== "paused" || !this.stream) return;

    if (this.seq >= this.maxChunks) {
      this.set({ warning: "Se alcanzó el límite de duración: pulsa Detener para terminar." });
      return;
    }

    this.set({ phase: "recording", warning: null });
    this.startSegment();
  }

  /* ---------- Cola de subida ---------- */

  private async pump() {
    const id = this.state.recordingId;
    if (this.pumping || !id) return;

    this.pumping = true;
    const gen = this.generation;
    let attempt = 0;

    try {
      while (this.queue.length) {
        if (gen !== this.generation) return;

        // Sin red no se gastan reintentos: se espera al evento "online".
        if (!navigator.onLine) {
          this.set({ retrying: true });
          await new Promise<void>((resolve) =>
            window.addEventListener("online", () => resolve(), { once: true }),
          );
          if (gen !== this.generation) return;
        }

        const item = this.queue[0];

        try {
          await recordingService.uploadChunk({
            recordingId: id,
            sequence: item.seq,
            chunk: item.blob,
          });
          if (gen !== this.generation) return;

          this.queue.shift();
          this.lastUploadedSeq = Math.max(this.lastUploadedSeq, item.seq);
          attempt = 0;
          this.set({ pendingChunks: this.queue.length, retrying: false });
        } catch (e) {
          if (gen !== this.generation) return;
          const err = e instanceof ApiError ? e : null;

          if (err && (CLOSED_CODES.has(err.code) || err.status === 403 || err.status === 404)) {
            // El backend ya cerró la grabación: se detiene la local.
            this.queue = [];
            this.serverClosed = true;
            this.set({ pendingChunks: 0, retrying: false, error: err.message });
            break;
          }

          if (err && err.status === 400) {
            // UNSUPPORTED_AUDIO / EMPTY_CHUNK: reintentar no lo arregla. Se descarta ESTE
            // fragmento para no bloquear el cierre de la grabación.
            this.queue.shift();
            this.set({
              pendingChunks: this.queue.length,
              warning: `Un fragmento no se pudo enviar (${err.message}).`,
            });
            continue;
          }

          // Red caída, 429 o 5xx: esperar y reintentar el MISMO fragmento.
          this.set({ retrying: true });
          await sleep(Math.min(30_000, 1000 * 2 ** Math.min(attempt++, 5)));
        }
      }
    } finally {
      if (gen === this.generation) {
        this.pumping = false;
        if (!this.queue.length) this.drained?.();
      }
    }

    // El servidor la cerró: se detiene también la parte local.
    if (gen === this.generation && this.serverClosed && this.state.phase !== "finishing") {
      void this.stop();
    }
  }

  /* ---------- Detener ---------- */

  async stop() {
    const phase = this.state.phase;
    if (phase !== "recording" && phase !== "paused") return;

    this.set({ phase: "finishing" });
    const gen = this.generation;

    await this.closeSegment();
    if (gen !== this.generation) return;
    this.releaseMic();

    // Esperar a que se suban todos los fragmentos pendientes.
    if (this.queue.length || this.pumping) {
      await new Promise<void>((resolve) => {
        this.drained = resolve;
        void this.pump();
      });
      if (gen !== this.generation) return;
      this.drained = null;
    }

    const id = this.state.recordingId;

    if (!id || this.lastUploadedSeq < 0) {
      this.set({
        phase: "error",
        error: this.state.error ?? "No se capturó audio durante la grabación.",
      });
      return;
    }

    if (!this.serverClosed) {
      const finished = await this.finishWithRetries(id, gen);
      if (gen !== this.generation) return;

      if (!finished) {
        // El backend la cierra solo a los 5 minutos con lo recibido.
        this.set({
          warning:
            "No se pudo avisar el cierre al servidor. Se cerrará sola en unos minutos con el audio recibido.",
        });
      }
    }

    this.set({ phase: "finished" });
  }

  /** POST /finish con reintentos: una red lenta justo al final no debe perder la clase. */
  private async finishWithRetries(id: string, gen: number): Promise<boolean> {
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        await recordingService.finishRecording({
          recordingId: id,
          lastSeq: this.lastUploadedSeq,
        });
        return true;
      } catch (e) {
        // Ya estaba cerrada (límite de duración, cierre automático): cuenta como terminada.
        if (e instanceof ApiError && CLOSED_CODES.has(e.code)) return true;
        if (e instanceof ApiError && e.status >= 400 && e.status < 500 && e.status !== 429) {
          return false;
        }
        await sleep(1000 * 2 ** attempt);
        if (gen !== this.generation) return false;
      }
    }
    return false;
  }

  /**
   * Cancelar una grabación que la persona decidió no guardar: no se sube lo pendiente y se
   * borra del servidor, para que no quede nada en la reunión.
   *
   * El backend no deja borrar una grabación "en curso", así que primero se cierra con lo que
   * ya recibió y luego se elimina para siempre. Devuelve false si el servidor no pudo borrarla
   * (la grabación local ya se descartó igual).
   */
  async discard(): Promise<boolean> {
    const phase = this.state.phase;
    if (phase !== "recording" && phase !== "paused") return true;

    const id = this.state.recordingId;
    const lastSeq = this.lastUploadedSeq;
    const serverClosed = this.serverClosed;

    this.stopCapture();
    this.reset();

    if (!id) return true;
    markDiscarded(id);

    try {
      if (!serverClosed) {
        try {
          await recordingService.finishRecording({ recordingId: id, lastSeq });
        } catch (e) {
          // Ya estaba cerrada: se puede borrar igual.
          if (!(e instanceof ApiError && CLOSED_CODES.has(e.code))) throw e;
        }
      }

      await recordingsService.deleteRecording(id);
      await recordingsService.deleteForever(id);
      return true;
    } catch {
      return false;
    }
  }

  /** Volver a "idle" después de terminar, para poder grabar otra. */
  reset() {
    this.generation++;
    window.clearTimeout(this.rotateTimer);
    this.pumping = false;
    this.drained?.();
    this.drained = null;
    this.seq = 0;
    this.lastUploadedSeq = -1;
    this.queue = [];
    this.serverClosed = false;
    this.elapsedBefore = 0;
    this.segmentStartedAt = null;
    this.recorder = null;
    this.state = { ...INITIAL, online: navigator.onLine };
    this.listeners.forEach((fn) => fn());
  }

  /**
   * Cerrar sesión con una grabación en curso: suelta el micrófono y olvida lo pendiente.
   * Si no, en un equipo compartido seguiría grabando y subiría fragmentos con el token
   * de quien entre después. El backend cierra la grabación solo.
   */
  abort() {
    if (!this.isActive) return;
    this.stopCapture();
    this.reset();
  }

  /** Detiene la captura sin guardar el fragmento en curso y suelta el micrófono. */
  private stopCapture() {
    window.clearTimeout(this.rotateTimer);

    if (this.recorder) {
      this.recorder.onstop = null;
      if (this.recorder.state !== "inactive") this.recorder.stop();
    }

    this.releaseMic();
  }

  /* ---------- Extras ---------- */

  /** Nivel del micrófono para la onda: un AnalyserNode leído 10 veces por segundo. */
  private startLevelMeter() {
    try {
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      ctx.createMediaStreamSource(this.stream!).connect(analyser);
      this.audioCtx = ctx;

      const data = new Uint8Array(analyser.fftSize);

      this.levelTimer = window.setInterval(() => {
        // En pausa la onda baja a cero.
        if (this.state.phase !== "recording") {
          if (this.state.levels.some((v) => v > 0)) this.set({ levels: [] });
          return;
        }

        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (const v of data) sum += ((v - 128) / 128) ** 2;
        const level = Math.min(1, Math.sqrt(sum / data.length) * 4);

        this.set({ levels: [...this.state.levels, level].slice(-BARS) });
      }, 100);
    } catch {
      /* sin onda: no es imprescindible */
    }
  }

  /** En el celular evita que la pantalla se apague durante la clase. */
  private async keepScreenOn() {
    try {
      if (this.wakeLock && !this.wakeLock.released) return;
      this.wakeLock = (await navigator.wakeLock?.request("screen")) ?? null;
    } catch {
      /* no soportado o sin permiso: no pasa nada */
    }
  }

  private releaseMic() {
    window.clearInterval(this.levelTimer);
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
    void this.audioCtx?.close();
    this.audioCtx = null;
    void this.wakeLock?.release();
    this.wakeLock = null;
  }
}

/** Una sola instancia para toda la app: sobrevive a los cambios de pantalla. */
export const recorder = new LiveRecorder();
