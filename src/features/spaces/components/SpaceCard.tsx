import { Folder, MoreVertical, UserRoundPlus } from "lucide-react";

import DropdownMenu from "../../../shared/components/ui/navigation/DropdownMenu";
import Button from "../../../shared/components/ui/buttons/Button";
import FavoriteButton from "./FavoriteButton";
import { spaceColorHex } from "../constants";
import type { Space } from "../types/spaces.types";
import { getSpaceMenuItems } from "../utils/spaceMenu";
import type { SpaceMenuActions } from "../utils/spaceMenu";

interface SpaceCardProps extends SpaceMenuActions {
  title: string;
  secondaryInfo: string;
  sessions?: number;

  /** Con la reunión, la tarjeta muestra el color de la carpeta y la estrella de favoritos. */
  space?: Pick<Space, "id" | "name" | "isFavorite" | "color">;

  onClick?: () => void;
  onManage?: () => void;
}

export default function SpaceCard({
  title,
  secondaryInfo,
  space,
  onClick,
  onManage,
  onSettings,
  onRename,
  onDelete,
  onLeave,
}: SpaceCardProps) {
  const items = getSpaceMenuItems({ onSettings, onRename, onDelete, onLeave });

  return (
    <article className="flex w-full items-center rounded-2xl border border-(--border) bg-(--surface) px-3 py-4 shadow-(--shadow-card) transition-colors hover:bg-(--surface-hover)">
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center gap-2 text-left"
      >
        <span
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--primary-surface) text-(--primary)"
          style={space?.color ? { color: spaceColorHex(space.color) } : undefined}
        >
          <Folder size={24} strokeWidth={2} aria-hidden="true" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block wrap-break-words font-semibold">{title}</span>
          <span className="block text-sm text-(--text-secondary)">{secondaryInfo}</span>
        </span>
      </button>

      {space && <FavoriteButton space={space} />}

      {onManage && (
        <Button variant="secondary" size="sm" icon={UserRoundPlus} onClick={onManage}>
          Gestionar
        </Button>
      )}

      {items.length > 0 && (
        <DropdownMenu
          label={`Más opciones de ${title}`}
          trigger={<MoreVertical size={20} aria-hidden="true" />}
          items={items}
        />
      )}
    </article>
  );
}
