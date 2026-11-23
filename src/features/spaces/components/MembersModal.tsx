import Modal from "../../../shared/components/ui/modals/Modal";
import MembersPanel from "./MembersPanel";

interface Props {
  spaceId: string;
  isOpen: boolean;
  onClose: () => void;
}

/** Gestión de usuarios en un diálogo: se abre sin salir de la pantalla de grabación. */
export default function MembersModal({ spaceId, isOpen, onClose }: Props) {
  return (
    <Modal isOpen={isOpen} title="Usuarios de la reunión" onClose={onClose} wide>
      <MembersPanel spaceId={spaceId} />
    </Modal>
  );
}
