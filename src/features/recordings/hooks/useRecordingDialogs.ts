import { useCallback, useState } from "react";

import type { Recording } from "../types/recordings.types";
import type { RecordingCardActions } from "../utils/recordingMenu";

export type RecordingDialogKind = "rename" | "delete" | "resources";

export interface RecordingDialogTarget {
  kind: RecordingDialogKind;
  recording: Recording;
}

/** Qué diálogo (renombrar, eliminar, enlaces) está abierto y para qué grabación. */
export function useRecordingDialogs() {
  const [target, setTarget] = useState<RecordingDialogTarget | null>(null);

  const close = useCallback(() => setTarget(null), []);

  const actionsFor = useCallback(
    (recording: Recording): RecordingCardActions => ({
      onRename: () => setTarget({ kind: "rename", recording }),
      onDelete: () => setTarget({ kind: "delete", recording }),
      onAddResource: () => setTarget({ kind: "resources", recording }),
    }),
    []
  );

  return { target, close, actionsFor };
}
