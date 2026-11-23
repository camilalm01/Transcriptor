import { MoreVertical } from "lucide-react";

import DropdownMenu from "../../../shared/components/ui/navigation/DropdownMenu";
import { getRecordingMenuItems } from "../utils/recordingMenu";
import type { RecordingCardActions } from "../utils/recordingMenu";
import type { Recording } from "../types/recordings.types";

interface Props extends RecordingCardActions {
  recording: Recording;
}

/** Botón de tres puntos con las acciones de la grabación (no se muestra si no hay ninguna). */
export default function RecordingCardMenu({ recording, ...actions }: Props) {
  const items = getRecordingMenuItems(recording, actions);

  if (items.length === 0) return null;

  return (
    <DropdownMenu
      label={`Más opciones de ${recording.title}`}
      trigger={<MoreVertical size={20} aria-hidden="true" />}
      items={items}
    />
  );
}
