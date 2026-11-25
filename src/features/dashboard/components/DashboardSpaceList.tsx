import LoadMoreButton from "../../../shared/components/ui/buttons/LoadMoreButton";
import type { CursorList } from "../../../lib/useCursorQuery";
import SpaceCard from "../../spaces/components/SpaceCard";
import SpaceCardSimple from "../../spaces/components/SpaceCardSimple";
import type { Space } from "../../spaces/types/spaces.types";
import { favoritesFirst } from "../../spaces/utils/favoritesFirst";

interface Props {
  list: CursorList<Space>;
  variant: "simple" | "standard";
  onOpen: (space: Space) => void;
  onSettings?: (space: Space) => void;
  secondaryInfoFor?: (space: Space) => string;
  onManage?: (space: Space) => void;
  onLeave?: (space: Space) => void;
  onRename?: (space: Space) => void;
  onDelete?: (space: Space) => void;
  emptyMessage?: string;
  noun?: string;
  /** Cuántos elementos mostrar en "Cargar más" cuando difiere de los que se listan (filtro local). */
  loadedCount?: number;
  /** Para filtrar o recortar lo que ya se cargó (por ejemplo, por rango de fechas). */
  spaces?: Space[];
}

export default function DashboardSpaceList({
  list,
  variant,
  onOpen,
  onSettings,
  secondaryInfoFor,
  onManage,
  onLeave,
  onRename,
  onDelete,
  emptyMessage,
  noun = "espacios",
  loadedCount,
  spaces = list.items,
}: Props) {
  const bind = (action?: (space: Space) => void, space?: Space) =>
    action && space ? () => action(space) : undefined;

  return (
    <>
      {list.isLoading && <p role="status">Cargando espacios...</p>}

      {list.error && (
        <p role="alert" className="text-red-500">
          {list.error instanceof Error ? list.error.message : "Error cargando espacios"}
        </p>
      )}

      {!list.isLoading && !list.error && spaces.length === 0 && emptyMessage && (
        <p className="text-center text-(--text-secondary)">{emptyMessage}</p>
      )}

      {favoritesFirst(spaces).map((space) =>
        variant === "simple" ? (
          <SpaceCardSimple
            key={space.id}
            title={space.name}
            space={space}
            onSettings={bind(onSettings, space)}
            subtitle={secondaryInfoFor?.(space)}
            participants={space.memberCounts?.approved ?? 0}
            pendingRequests={space.memberCounts?.pending ?? 0}
            onClick={() => onOpen(space)}
          />
        ) : (
          <SpaceCard
            key={space.id}
            title={space.name}
            space={space}
            onSettings={bind(onSettings, space)}
            secondaryInfo={secondaryInfoFor?.(space) ?? ""}
            onManage={bind(onManage, space)}
            onLeave={bind(onLeave, space)}
            onRename={bind(onRename, space)}
            onDelete={bind(onDelete, space)}
            onClick={() => onOpen(space)}
          />
        ),
      )}

      <LoadMoreButton
        hasNextPage={list.hasNextPage}
        loading={list.isFetchingNextPage}
        onClick={() => void list.fetchNextPage()}
        loaded={loadedCount ?? spaces.length}
        noun={noun}
      />
    </>
  );
}
