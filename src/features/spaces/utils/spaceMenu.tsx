import { LogOut, Pencil, Settings, Trash2 } from "lucide-react";

import type { MenuItem } from "../../../shared/components/ui/navigation/DropdownMenu";

export interface SpaceMenuActions {
  /** Ajustes: favorito, color y (para miembros) salir de la reunión. */
  onSettings?: () => void;
  onRename?: () => void;
  onDelete?: () => void;
  /** Abandonar la reunión (solo para miembros que no son dueños). */
  onLeave?: () => void;
}

/** Solo se ofrecen las acciones que la persona puede hacer (un miembro no renombra ni elimina). */
export function getSpaceMenuItems({
  onSettings,
  onRename,
  onDelete,
  onLeave,
}: SpaceMenuActions): MenuItem[] {
  const items: MenuItem[] = [];

  if (onSettings) {
    items.push({
      id: "settings",
      label: "Ajustes y color",
      icon: <Settings size={16} aria-hidden="true" />,
      onClick: onSettings,
    });
  }

  if (onRename) {
    items.push({
      id: "rename",
      label: "Renombrar",
      icon: <Pencil size={16} aria-hidden="true" />,
      onClick: onRename,
    });
  }

  if (onDelete) {
    items.push({
      id: "delete",
      label: "Eliminar",
      icon: <Trash2 size={16} aria-hidden="true" />,
      danger: true,
      onClick: onDelete,
    });
  }

  if (onLeave) {
    items.push({
      id: "leave",
      label: "Abandonar reunión",
      icon: <LogOut size={16} aria-hidden="true" />,
      danger: true,
      onClick: onLeave,
    });
  }

  return items;
}
