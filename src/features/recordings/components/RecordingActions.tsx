import { useState } from "react";
import { Download, Ellipsis, Eye, EyeOff } from "lucide-react";

import Button from "../../../shared/components/ui/buttons/Button";
import { isExportable } from "../../../shared/utils/format";
import ExportModal from "./ExportModal";
import MoreActionsModal from "./MoreActionsModal";
import VisibilityModal from "./VisibilityModal";
import type { Recording } from "../types/recordings.types";

interface Props {
  recording: Recording;
}

type Open = "export" | "visibility" | "more" | null;

/**
 * Acciones de una grabación.
 * - Exportar: cualquiera con acceso (si el espacio lo permite).
 * - Visibilidad y Más: solo el dueño.
 */
export default function RecordingActions({ recording }: Props) {
  const [open, setOpen] = useState<Open>(null);

  const isOwner = recording.myRole === "OWNER";
  const canExport = isExportable(recording.status);
  const hasSpace = Boolean(recording.space?.id ?? recording.spaceId);
  const isPrivate = recording.visibility === "PRIVATE";

  const close = () => setOpen(null);

  return (
    <div className="space-y-3">
      {canExport && (
        <Button fullWidth icon={Download} onClick={() => setOpen("export")}>
          Exportar
        </Button>
      )}

      {isOwner && recording.status !== "RECORDING" && (
        <div className="flex flex-wrap gap-3 min-w-40 *:flex-1">
          {hasSpace && (
            <Button
              fullWidth
              variant="secondary"
              icon={isPrivate ? EyeOff : Eye}
              onClick={() => setOpen("visibility")}
            >
              {isPrivate ? "Privada" : "Visibilidad"}
            </Button>
          )}

          <Button
            fullWidth
            variant="secondary"
            icon={Ellipsis}
            aria-label="Más acciones"
            onClick={() => setOpen("more")}
          >
            Más
          </Button>
        </div>
      )}

      {/* Se montan solo abiertos: así su estado interno parte siempre de los datos actuales */}
      {open === "export" && (
        <ExportModal recording={recording} isOpen onClose={close} />
      )}

      {open === "visibility" && (
        <VisibilityModal recording={recording} isOpen onClose={close} />
      )}

      {open === "more" && (
        <MoreActionsModal recording={recording} isOpen onClose={close} />
      )}
    </div>
  );
}
