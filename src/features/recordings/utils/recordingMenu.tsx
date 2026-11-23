import { Link2, Pencil, Trash2 } from "lucide-react";

import type { MenuItem } from "../../../shared/components/ui/navigation/DropdownMenu";
import { isPublished } from "./recordingFilters";
import type { Recording } from "../types/recordings.types";

export interface RecordingCardActions {
  onRename?: () => void;
  onDelete?: () => void;
  onAddResource?: () => void;
}

/** Acciones que la persona puede hacer sobre una grabación según su rol y su estado. */
export function getRecordingMenuItems(
  recording: Recording,
  { onRename, onDelete, onAddResource }: RecordingCardActions
): MenuItem[] {
  if (recording.myRole !== "OWNER") return [];

  const items: MenuItem[] = [];

  if (onRename) {
    items.push({ id: "rename", label: "Renombrar", icon: <Pencil size={16} aria-hidden="true" />, onClick: onRename });
  }

  // Los enlaces de recursos solo van en grabaciones publicadas: no en las que se procesan ni en las "Por publicar".
  if (onAddResource && isPublished(recording)) {
    items.push({
      id: "resources",
      label: "Añadir enlace de recursos",
      icon: <Link2 size={16} aria-hidden="true" />,
      onClick: onAddResource,
    });
  }

  if (onDelete) {
    items.push({ id: "delete", label: "Eliminar", icon: <Trash2 size={16} aria-hidden="true" />, danger: true, onClick: onDelete });
  }

  return items;
}

