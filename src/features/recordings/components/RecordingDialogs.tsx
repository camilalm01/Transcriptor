import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import RenameModal from "../../../shared/components/ui/modals/RenameModal";
import { useRecordingActions } from "../hooks/useRecordingActions";
import type { RecordingDialogTarget } from "../hooks/useRecordingDialogs";

interface Props {
  target: RecordingDialogTarget | null;
  onClose: () => void;
}

/** Los diálogos que se abren desde el menú de una grabación. */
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
