import { Pencil, Trash2 } from "lucide-react";

import type { MenuItem } from "../../../shared/components/ui/navigation/DropdownMenu";
import type { Recording } from "../types/recordings.types";

export interface RecordingCardActions {
  onRename?: () => void;
  onDelete?: () => void;
}

/** Acciones que la persona puede hacer sobre una grabación según su rol y su estado. */
export function getRecordingMenuItems(
  recording: Recording,
  { onRename, onDelete }: RecordingCardActions,
): MenuItem[] {
  if (recording.myRole !== "OWNER") return [];

  const items: MenuItem[] = [];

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

  return items;
}
