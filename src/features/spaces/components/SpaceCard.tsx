import { Folder, MoreVertical, UsersRound, Pencil, Trash2, Settings } from "lucide-react";

import BaseCard from "../../../shared/components/ui/cards/BaseCard";
import DropdownMenu from "../../../shared/components/ui/navigation/DropdownMenu";
import Button from "../../../shared/components/ui/buttons/Button";
import FavoriteButton from "./FavoriteButton";
import { spaceColorHex } from "../constants";
import type { Space } from "../types/spaces.types";

interface SpaceCardProps {
  title: string;
  secondaryInfo: string;
  sessions?: number;

  /** Si viene, la tarjeta muestra el color de carpeta y la estrella de favoritos. */
  space?: Pick<Space, "id" | "name" | "isFavorite" | "color">;

  onClick?: () => void;
  onManage?: () => void;
  onSettings?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
}

export default function SpaceCard({
  title,
  secondaryInfo,
  sessions,
  space,
  onClick,
  onManage,
  onSettings,
  onRename,
  onDelete,
}: SpaceCardProps) {
  return (
    <BaseCard onClick={onClick}>
      <div
        className="
          flex
          items-center
          justify-between
          gap-2
        "
      >
        {/* Icono */}
        <div
          className="
            flex
            items-center
            justify-center

            h-10
            w-10
            shrink-0
            
            text-(--primary)
          "
          style={space?.color ? { color: spaceColorHex(space.color) } : undefined}
        >
          <Folder size={28} strokeWidth={3} />
        </div>
        {/* Información */}
        <div
          className="
            flex-1
            min-w-0
          "
        >
          <h3
            className="
              truncate

              text-md
              font-bold

              text-(--text)
            "
          >
            {title}
          </h3>

          {sessions !== undefined && (
            <p
              className=" text-sm text-(--text-secondary)">
              {sessions} sesiones
            </p>
          )}
          <p
            className="text-sm text-(--text-secondary)">
            {secondaryInfo}
          </p>
        </div>

        {/* Acciones */}
        <div
          className="flex items-center gap-2"
          onClick={(e) => e.stopPropagation()}
        >
          {space && <FavoriteButton space={space} />}

          {onManage && (
            <Button
              variant="secondary"
              size="sm"
              icon={UsersRound}
              onClick={onManage}
            >
              Gestionar
            </Button>
          )}

          <DropdownMenu
            trigger={
              <MoreVertical size={18} />
            }
            items={[
              ...(onSettings
                ? [
                    {
                      id: "settings",
                      label: "Ajustes",
                      icon: <Settings size={16} />,
                      onClick: () => onSettings(),
                    },
                  ]
                : []),
              {
                id: "rename",
                label: "Renombrar",
                icon: (
                  <Pencil size={16} />
                ),
                onClick: () =>
                  onRename?.(),
              },
              {
                id: "delete",
                label: "Eliminar",
                icon: (
                  <Trash2 size={16} />
                ),
                danger: true,
                onClick: () =>
                  onDelete?.(),
              },
            ]}
          />
        </div>
      </div>
    </BaseCard>
  );
}