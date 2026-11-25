import { Save, Trash2 } from "lucide-react";

import Modal from "../../../shared/components/ui/modals/Modal";
import Button from "../../../shared/components/ui/buttons/Button";

interface Props {
  isOpen: boolean;
  /** Cerrar el diálogo sin decidir: la grabación continúa. */
  onContinue: () => void;
  onSave: () => void;
  onDiscard: () => void;
}

/** Al detener: guardar o cancelar. Cancelar no deja nada en la reunión. */
export default function StopRecordingModal({ isOpen, onContinue, onSave, onDiscard }: Props) {
  return (
    <Modal isOpen={isOpen} title="¿Guardar la grabación?" onClose={onContinue}>
      <div className="space-y-5">
        <p className="text-(--text-secondary)">
          Si la cancelas, se descarta y no se sube nada a la reunión.
        </p>

        <div className="space-y-3">
          <Button fullWidth size="lg" icon={Save} onClick={onSave}>
            Guardar
          </Button>

          <Button fullWidth variant="danger" icon={Trash2} onClick={onDiscard}>
            Cancelar grabación
          </Button>

          <Button fullWidth variant="secondary" onClick={onContinue}>
            Seguir grabando
          </Button>
        </div>
      </div>
    </Modal>
  );
}
