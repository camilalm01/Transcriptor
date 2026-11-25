import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import { useToast } from "../../../contexts/toast/useToast";
import { useLeaveSpace } from "../hooks/useSpaceActions";

interface Props {
  space: { id: string; name: string };
  onClose: () => void;
  /** Se llama cuando ya salió de la reunión (por ejemplo, para volver a la lista). */
  onLeft?: () => void;
}

/** Confirmación para abandonar una reunión de la que se es miembro. */
export default function LeaveSpaceDialog({ space, onClose, onLeft }: Props) {
  const leave = useLeaveSpace(space.id);
  const toast = useToast();

  return (
    <ConfirmModal
      isOpen
      danger
      title={`¿Salir de ${space.name}?`}
      message="Dejarás de ver sus grabaciones. Para volver tendrás que pedir acceso de nuevo."
      onClose={onClose}
      onConfirm={() =>
        leave.mutate(undefined, {
          onSuccess: () => {
            toast({ tone: "success", title: "Saliste de la reunión", body: space.name });
            onClose();
            onLeft?.();
          },
          onError: (error) => {
            toast({ tone: "error", title: "No se pudo salir de la reunión", body: error.message });
            onClose();
          },
        })
      }
    />
  );
}
