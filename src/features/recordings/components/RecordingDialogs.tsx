import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import RenameModal from "../../../shared/components/ui/modals/RenameModal";
import { useRecordingActions } from "../hooks/useRecordingActions";
import type { RecordingDialogTarget } from "../hooks/useRecordingDialogs";
import ResourceLinksModal from "./ResourceLinksModal";

interface Props {
  target: RecordingDialogTarget | null;
  onClose: () => void;
}

/** Los tres diálogos que se abren desde el menú de una grabación. */
export default function RecordingDialogs({ target, onClose }: Props) {
  const { updateRecording, deleteRecording } = useRecordingActions();

  if (!target) return null;

  const { kind, recording } = target;

  if (kind === "rename") {
    return (
      <RenameModal
        isOpen
        title="Renombrar grabación"
        defaultValue={recording.title}
        onClose={onClose}
        onConfirm={(title) => {
          updateRecording.mutate({ id: recording.id, data: { title } });
          onClose();
        }}
      />
    );
  }

  if (kind === "delete") {
    return (
      <ConfirmModal
        isOpen
        danger
        title="Eliminar grabación"
        message={`«${recording.title}» irá a la papelera. Podrás recuperarla desde allí.`}
        onClose={onClose}
        onConfirm={() => {
          deleteRecording.mutate(recording.id);
          onClose();
        }}
      />
    );
  }

  return <ResourceLinksModal isOpen recording={recording} onClose={onClose} />;
}
