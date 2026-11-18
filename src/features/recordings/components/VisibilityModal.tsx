import Modal from "../../../shared/components/ui/modals/Modal";
import { useMembers } from "../../spaces/hooks/useSpaceActions";
import { useRecordingActions } from "../hooks/useRecordingActions";
import type { Recording } from "../types/recordings.types";

interface Props {
  recording: Recording;
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Quién ve la grabación (solo dueño):
 * - Publicada / privada.
 * - Ocultarla a miembros concretos (lista vacía = la ven todos).
 */
export default function VisibilityModal({ recording, isOpen, onClose }: Props) {
  const spaceId = recording.space?.id ?? recording.spaceId;

  const { data: members = [], isLoading } = useMembers(
    isOpen ? spaceId : "",
    "APPROVED"
  );

  const { updateRecording, setHiddenFrom } = useRecordingActions();

  const hidden = new Set(recording.hiddenFrom ?? []);
  const published = recording.visibility === "PUBLISHED";

  const toggleHidden = (userId: string) => {
    const next = new Set(hidden);

    if (next.has(userId)) next.delete(userId);
    else next.add(userId);

    setHiddenFrom.mutate({ id: recording.id, userIds: [...next] });
  };

  const error = updateRecording.error ?? setHiddenFrom.error;

  return (
    <Modal isOpen={isOpen} title="¿Quién la ve?" onClose={onClose}>
      <div className="space-y-5">
        {recording.adminDisabled && (
          <p role="alert" className="text-red-600">
            El administrador ocultó esta grabación a los miembros.
          </p>
        )}

        <label className="flex items-start gap-3 rounded-2xl border border-(--border) bg-(--surface) p-4">
          <input
            type="checkbox"
            role="switch"
            className="mt-1 h-5 w-5"
            checked={published}
            disabled={updateRecording.isPending}
            onChange={(e) =>
              updateRecording.mutate({
                id: recording.id,
                data: { visibility: e.target.checked ? "PUBLISHED" : "PRIVATE" },
              })
            }
          />

          <span>
            <strong>Publicada en la reunión</strong>

            <span className="block text-sm text-(--text-secondary)">
              {published
                ? "Los miembros de la reunión la ven."
                : "Solo tú la ves."}
            </span>
          </span>
        </label>

        {published && (
          <fieldset className="space-y-2">
            <legend className="font-semibold">Ocultar a personas concretas</legend>

            {isLoading && <p role="status">Cargando miembros...</p>}

            {!isLoading && members.length === 0 && (
              <p className="text-sm text-(--text-secondary)">
                Esta reunión aún no tiene miembros.
              </p>
            )}

            <ul className="space-y-2">
              {members.map((m) => (
                <li key={m.userId}>
                  <label className="flex items-center gap-3 rounded-xl border border-(--border) bg-(--surface) p-3">
                    <input
                      type="checkbox"
                      className="h-5 w-5"
                      checked={hidden.has(m.userId)}
                      disabled={setHiddenFrom.isPending}
                      onChange={() => toggleHidden(m.userId)}
                      aria-label={`Ocultar a ${m.name}`}
                    />

                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{m.name}</span>

                      <span className="block text-sm text-(--text-secondary)">
                        {hidden.has(m.userId) ? "No la ve" : "La ve"}
                      </span>
                    </span>
                  </label>
                </li>
              ))}
            </ul>

            <p className="text-sm text-(--text-secondary)">
              Marca a quien NO debe verla. Los demás miembros la siguen viendo.
            </p>
          </fieldset>
        )}

        {error && (
          <p role="alert" className="text-red-600">
            {error.message}
          </p>
        )}
      </div>
    </Modal>
  );
}
