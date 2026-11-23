import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { Pause, Play } from "lucide-react";

import { API_URL } from "../../../api/client";
import { clock } from "../../../shared/utils/format";
import { useAudioParts } from "../hooks/useAudioParts";

export interface PlayerHandle {
  /** Salta a `sec` (segundos desde el inicio de la grabación). */
  seek: (sec: number, play?: boolean) => void;
  /** Tiempo actual, en segundos desde el inicio. */
  time: () => number;
}

interface Props {
  recordingId: string;
  onTime?: (sec: number) => void;
  onPlayState?: (playing: boolean) => void;
}

const SPEEDS = [1, 1.25, 1.5, 2];

/**
 * Reproductor del audio original (solo dueño).
 *
 * GET /recordings/:id/audio devuelve varias partes: un archivo subido tiene una;
 * una grabación en vivo, una por fragmento de 30 s. Se reproducen en orden y el
 * tiempo "global" es startSec de la parte + currentTime dentro de ella.
 * Si el miembro no puede escuchar (403) o el audio ya se borró, no muestra nada.
 */
const AudioPlayer = forwardRef<PlayerHandle, Props>(function AudioPlayer(
  { recordingId, onTime, onPlayState },
  ref
) {
  const audio = useAudioParts(recordingId);

  const el = useRef<HTMLAudioElement>(null);
  const pendingSeek = useRef<{ offset: number; play: boolean } | null>(null);
  const refetches = useRef(0);
  const prevPart = useRef(0);

  const [part, setPart] = useState(0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  const parts = audio.data?.parts ?? [];
  const current = parts[part];
  const total = parts.reduce(
    (max, p) => Math.max(max, p.startSec + p.durationSec),
    0
  );

  const seek = (sec: number, play = true) => {
    const idx = Math.max(0, parts.findLastIndex((p) => p.startSec <= sec));
    const offset = sec - (parts[idx]?.startSec ?? 0);

    if (idx === part && el.current) {
      el.current.currentTime = offset;
      if (play) void el.current.play();
    } else {
      pendingSeek.current = { offset, play };
      setPart(idx);
    }
  };

  useImperativeHandle(ref, () => ({ seek, time: () => time }));

  // Al cambiar de parte: aplicar el salto pendiente o seguir reproduciendo.
  // Si solo cambió la URL (permiso renovado), se conserva la posición.
  useEffect(() => {
    const a = el.current;
    if (!a || !current) return;

    a.playbackRate = speed;

    const pending =
      pendingSeek.current ??
      (prevPart.current === part
        ? { offset: Math.max(0, time - current.startSec), play: playing }
        : null);

    pendingSeek.current = null;
    prevPart.current = part;

    const onReady = () => {
      refetches.current = 0;
      if (pending) a.currentTime = pending.offset;
      if (pending?.play || playing) void a.play();
    };

    a.addEventListener("loadedmetadata", onReady, { once: true });

    return () => a.removeEventListener("loadedmetadata", onReady);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [part, current?.url]);

  useEffect(() => {
    if (el.current) el.current.playbackRate = speed;
  }, [speed]);

  const report = (value: boolean) => {
    setPlaying(value);
    onPlayState?.(value);
  };

  if (audio.isPending) {
    return (
      <p role="status" className="text-sm text-(--text-secondary)">
        Cargando audio...
      </p>
    );
  }

  // AUDIO_PURGED, AUDIO_NOT_AVAILABLE o un miembro: sin reproductor
  if (audio.error || !current) return null;

  return (
    <div
      role="group"
      aria-label="Reproductor de audio"
      className="flex items-center gap-3 rounded-2xl border border-(--border) bg-(--surface) p-3"
    >
      <audio
        ref={el}
        src={API_URL + current.url}
        preload="metadata"
        onPlay={() => report(true)}
        onPause={() => report(false)}
        onTimeUpdate={(e) => {
          const t = current.startSec + e.currentTarget.currentTime;
          setTime(t);
          onTime?.(t);
        }}
        onEnded={() => {
          if (part < parts.length - 1) {
            report(true);
            setPart(part + 1);
          } else {
            report(false);
          }
        }}
        // URL vencida: pedir nuevas (como mucho 2 veces, para no entrar en bucle)
        onError={() => {
          if (refetches.current++ < 2) void audio.refetch();
        }}
      />

      <button
        type="button"
        onClick={() => (playing ? el.current?.pause() : void el.current?.play())}
        aria-label={playing ? "Pausar" : "Reproducir"}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(--primary) text-(--text-on-primary)"
      >
        {playing ? (
          <Pause size={18} fill="currentColor" />
        ) : (
          <Play size={18} fill="currentColor" />
        )}
      </button>

      <span className="w-16 shrink-0 text-sm tabular-nums">{clock(time)}</span>

      <input
        type="range"
        min={0}
        max={Math.max(1, total)}
        step={1}
        value={Math.min(time, total)}
        onChange={(e) => seek(Number(e.target.value), playing)}
        aria-label="Posición del audio"
        className="min-w-0 flex-1"
      />

      <span className="hidden w-16 shrink-0 text-sm tabular-nums text-(--text-secondary) sm:block">
        {clock(total)}
      </span>

      <button
        type="button"
        onClick={() =>
          setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length])
        }
        aria-label={`Velocidad ${speed}x`}
        className="shrink-0 rounded-xl border border-(--border) px-3 py-2 text-sm font-semibold"
      >
        {speed}×
      </button>
    </div>
  );
});

export default AudioPlayer;
