import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import RenameModal from "../../../shared/components/ui/modals/RenameModal";
import { useSpaceActions } from "../hooks/useSpaceActions";
import type { Space } from "../types/spaces.types";

export interface SpaceDialogTarget {
  space: Pick<Space, "id" | "name">;
  kind: "rename" | "delete";
}

interface Props {
  target: SpaceDialogTarget | null;
  onClose: () => void;
  /** Se llama cuando la reunión se eliminó con éxito. */
  onDeleted?: () => void;
  renameTitle?: string;
}

/** Diálogos para renombrar o eliminar una reunión (el dueño las gestiona desde sus listas). */
export default function SpaceManageDialogs({ target, onClose, onDeleted, renameTitle }: Props) {
  const { updateSpace, deleteSpace } = useSpaceActions();
  const space = target?.space;

  return (
    <>
      <RenameModal
        isOpen={target?.kind === "rename"}
        title={renameTitle}
        defaultValue={space?.name}
        onClose={onClose}
        onConfirm={(name) => {
          if (!space) return;
          updateSpace.mutate({ id: space.id, data: { name } });
          onClose();
        }}
      />

      <ConfirmModal
        isOpen={target?.kind === "delete"}
        danger
        title="Eliminar reunión"
        message="Esta reunión será eliminada."
        onClose={onClose}
        onConfirm={() => {
          if (!space) return;
          deleteSpace.mutate(space.id, { onSuccess: onDeleted });
          onClose();
        }}
      />
    </>
  );
}
