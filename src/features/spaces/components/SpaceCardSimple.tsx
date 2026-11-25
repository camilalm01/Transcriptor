import { ChevronRight, Folder } from "lucide-react";

import FavoriteButton from "./FavoriteButton";
import { spaceColorHex } from "../constants";
import type { Space } from "../types/spaces.types";

interface SpaceCardSimpleProps {
  title: string;
  participants?: number;
  pendingRequests?: number;
  sessions?: number;
  /** Texto bajo el nombre; si se da, reemplaza al conteo de participantes. */
  subtitle?: string;
  /** Con la reunión, muestra el color de la carpeta y la estrella de favoritos. */
  space?: Pick<Space, "id" | "name" | "isFavorite" | "color">;
  onClick?: () => void;
  /** Abre los ajustes (color, favorito). */
  onSettings?: () => void;
}

export default function SpaceCardSimple({
  title,
  participants = 0,
  pendingRequests = 0,
  sessions,
  subtitle,
  space,
  onClick,
  onSettings,
}: SpaceCardSimpleProps) {
  return (
    <article className="w-full rounded-2xl border border-(--border) bg-(--surface) p-4 shadow-(--shadow-card) transition-colors hover:bg-(--surface-hover)">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onClick}
          className="flex min-h-14 min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--primary-surface) text-(--primary)"
            style={space?.color ? { color: spaceColorHex(space.color) } : undefined}
          >
            <Folder size={24} strokeWidth={2} aria-hidden="true" />
          </span>

          <span className="min-w-0 flex-1">
            <span className="block wrap-break-word text-lg font-semibold">{title}</span>

            {sessions !== undefined && (
              <span className="block text-sm text-(--text-secondary)">{sessions} sesiones</span>
            )}

            <span className="block text-sm text-(--text-secondary)">
              {subtitle ?? (
                <>
                  {participants} participantes
                  {pendingRequests > 0 && ` · ${pendingRequests} solicitudes`}
                </>
              )}
            </span>
          </span>
        </button>

        {space && <FavoriteButton space={space} />}
        <ChevronRight size={24} className="shrink-0" aria-hidden="true" />
        <span className="sr-only">Abrir</span>
      </div>

      {onSettings && (
        <button
          type="button"
          onClick={onSettings}
          className="mt-3 flex min-h-11 w-full items-center justify-center rounded-xl border border-(--border) font-semibold text-(--primary) hover:bg-(--surface-hover)"
        >
          Color y ajustes
        </button>
      )}
    </article>
  );
}