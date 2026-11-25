import { useCallback, useState } from "react";

import type { Recording } from "../types/recordings.types";
import type { RecordingCardActions } from "../utils/recordingMenu";

type RecordingDialogKind = "rename" | "delete";

export interface RecordingDialogTarget {
  kind: RecordingDialogKind;
  recording: Recording;
}

/** Qué diálogo (renombrar, eliminar) está abierto y para qué grabación. */
export function useRecordingDialogs() {
  const [target, setTarget] = useState<RecordingDialogTarget | null>(null);

  const close = useCallback(() => setTarget(null), []);

  const actionsFor = useCallback(
    (recording: Recording): RecordingCardActions => ({
      onRename: () => setTarget({ kind: "rename", recording }),
      onDelete: () => setTarget({ kind: "delete", recording }),
    }),
    [],
  );

  return { target, close, actionsFor };
}
