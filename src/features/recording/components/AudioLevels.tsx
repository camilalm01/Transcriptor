import { cn } from "../../../shared/utils/cn";

interface AudioLevelsProps {
  /** Niveles del micrófono (0–1), del más viejo al más nuevo. */
  levels: number[];
  active: boolean;
  bars?: number;
  className?: string;
}

/** Onda del micrófono: confirma de un vistazo que el audio se está captando. */
export default function AudioLevels({
  levels,
  active,
  bars = 24,
  className,
}: AudioLevelsProps) {
  const padded = [...Array(Math.max(0, bars - levels.length)).fill(0), ...levels].slice(-bars);

  return (
    <div
      aria-hidden="true"
      className={cn("flex h-12 items-center justify-center gap-1", className)}
    >
      {padded.map((level: number, i: number) => (
        <span
          key={i}
          className={cn(
            "w-1.5 rounded-full transition-[height] duration-100",
            "bg-(--live-wave)",
            !active && "opacity-40"
          )}
          style={{ height: `${active ? 12 + level * 88 : 12}%` }}
        />
      ))}
    </div>
  );
}
