import { useState } from "react";
import { AudioLines, Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import Modal from "../../../shared/components/ui/modals/Modal";
import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import { useAuth } from "../../../contexts/auth/useAuth";
import { RETENTION_DAYS, retentionEnd } from "../../../shared/utils/format";
import { useAllSpaces } from "../../spaces/hooks/useSpaces";
import { useRecordingActions } from "../hooks/useRecordingActions";
import type { Recording } from "../types/recordings.types";

interface Props {
  recording: Recording;
  isOpen: boolean;
  onClose: () => void;
}

type Confirm = "audio" | "trash" | null;

/** Renombrar, mover de reunión, borrar el audio original o mandar a la papelera. */
export default function MoreActionsModal({ recording, isOpen, onClose }: Props) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const currentSpaceId = recording.space?.id ?? recording.spaceId ?? "";

  const [title, setTitle] = useState(recording.title);
  const [spaceId, setSpaceId] = useState(currentSpaceId);
  const [confirm, setConfirm] = useState<Confirm>(null);

  const { data: spaces = [] } = useAllSpaces(user?.id ?? "", "speaker");
  const { updateRecording, deleteAudio, deleteRecording } = useRecordingActions();

  const changed =
    title.trim() !== recording.title || spaceId !== currentSpaceId;

  const error =
    updateRecording.error ?? deleteAudio.error ?? deleteRecording.error;

  const save = () =>
    updateRecording.mutate(
      {
        id: recording.id,
        data: { title: title.trim(), spaceId: spaceId || null },
      },
      { onSuccess: onClose }
    );

  return (
    <>
      <Modal isOpen={isOpen} title="Más acciones" onClose={onClose}>
        <div className="space-y-5">
          <div className="space-y-2">
            <label htmlFor="rec-title" className="font-semibold">
              Título
            </label>

            <Input
              id="rec-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="rec-space" className="font-semibold">
              Reunión
            </label>

            <select
              id="rec-space"
              value={spaceId}
              onChange={(e) => setSpaceId(e.target.value)}
              className="h-14 w-full rounded-2xl border border-(--border) bg-(--surface) px-4"
            >
              {!currentSpaceId && <option value="">Sin reunión</option>}

              {spaces.map((space) => (
                <option key={space.id} value={space.id}>
                  {space.name}
                </option>
              ))}
            </select>
          </div>

          <Button
            fullWidth
            loading={updateRecording.isPending}
            disabled={!changed || title.trim().length < 1}
            onClick={save}
          >
            Guardar cambios
          </Button>

          {error && (
            <p role="alert" className="text-red-600">
              {error.message}
            </p>
          )}

          <div className="space-y-3 border-t border-(--border) pt-4">
            {recording.audioAvailable && (
              <div className="space-y-1">
                <Button
                  fullWidth
                  variant="secondary"
                  icon={AudioLines}
                  onClick={() => setConfirm("audio")}
                >
                  Borrar audio original
                </Button>

                <p className="text-sm text-(--text-secondary)">
                  Se borra solo el{" "}
                  {retentionEnd(recording.createdAt).toLocaleDateString()}. La
                  transcripción y el resumen se quedan.
                </p>
              </div>
            )}

            <div className="space-y-1">
              <Button
                fullWidth
                variant="danger"
                icon={Trash2}
                onClick={() => setConfirm("trash")}
              >
                Mover a la papelera
              </Button>

              <p className="text-sm text-(--text-secondary)">
                Puedes restaurarla durante {RETENTION_DAYS} días.
              </p>
            </div>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={confirm === "audio"}
        title="¿Borrar el audio original?"
        message="No se puede recuperar. La transcripción y el resumen se conservan."
        danger
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          deleteAudio.mutate(recording.id);
          setConfirm(null);
        }}
      />

      <ConfirmModal
        isOpen={confirm === "trash"}
        title="Mover a la papelera"
        message={`«${recording.title}» se moverá a la papelera. Podrás restaurarla durante ${RETENTION_DAYS} días.`}
        danger
        onClose={() => setConfirm(null)}
        onConfirm={() => {
          deleteRecording.mutate(recording.id, {
            onSuccess: () => navigate("/trash"),
          });
          setConfirm(null);
        }}
      />
    </>
  );
}
