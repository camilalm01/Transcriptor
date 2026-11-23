import { useState } from "react";
import { AudioLines, History, Info, Trash2 } from "lucide-react";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";
import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import {
  DAY_MS,
  RETENTION_DAYS,
  retentionEnd,
  timeAgo,
} from "../../../shared/utils/format";
import { useTrash, useTrashActions } from "../hooks/useTrash";
import type { Recording } from "../types/recordings.types";

type Pending =
  | { kind: "one"; recording: Recording }
  | { kind: "all"; items: Recording[] }
  | null;

const daysLeft = (deletedAt: string) =>
  Math.max(
    0,
    Math.ceil((retentionEnd(deletedAt).getTime() - Date.now()) / DAY_MS)
  );

/**
 * Papelera: grabaciones borradas por el dueño. Se eliminan solas a los
 * 30 días; antes se pueden restaurar (vuelven con la misma visibilidad).
 */
export default function TrashPage() {
  const [pending, setPending] = useState<Pending>(null);

  const { data: items = [], isLoading, error } = useTrash();
  const { restore, deleteForever, emptyTrash } = useTrashActions();

  const busyId = (id: string) =>
    (restore.isPending && restore.variables === id) ||
    (deleteForever.isPending && deleteForever.variables === id);

  const actionError = restore.error ?? deleteForever.error ?? emptyTrash.error;

  const confirmDelete = () => {
    if (pending?.kind === "one") deleteForever.mutate(pending.recording.id);
    if (pending?.kind === "all") emptyTrash.mutate(pending.items);
    setPending(null);
  };

  return (
    <MainLayout>
      <Header title="Papelera" showBackButton />

      <div className="space-y-5 p-5">
        <p className="text-(--text-secondary)">
          Lo que borres se elimina definitivamente a los {RETENTION_DAYS} días.
          Puedes restaurarlo antes.
        </p>

        {items.length > 0 && (
          <Button
            variant="danger"
            icon={Trash2}
            loading={emptyTrash.isPending}
            onClick={() => setPending({ kind: "all", items })}
          >
            Vaciar papelera
          </Button>
        )}

        {isLoading && <p role="status">Cargando papelera...</p>}

        {error && (
          <p role="alert" className="text-red-600">
            {error.message}
          </p>
        )}

        {actionError && (
          <p role="alert" className="text-red-600">
            {actionError.message}
          </p>
        )}

        {!isLoading && !error && items.length === 0 && (
          <div className="space-y-2 rounded-2xl border border-(--border) bg-(--surface) p-8 text-center">
            <Trash2 size={28} className="mx-auto" aria-hidden="true" />

            <h2 className="text-lg font-semibold">La papelera está vacía</h2>

            <p className="text-(--text-secondary)">
              Las grabaciones que borres aparecerán aquí durante {RETENTION_DAYS} días.
            </p>
          </div>
        )}

        <ul className="space-y-3">
          {items.map((recording) => {
            const left = recording.deletedAt
              ? daysLeft(recording.deletedAt)
              : RETENTION_DAYS;

            return (
              <li
                key={recording.id}
                className="space-y-3 rounded-2xl border border-(--border) bg-(--surface) p-4"
              >
                <div className="flex items-start gap-3">
                  <AudioLines size={20} className="mt-1 shrink-0" aria-hidden="true" />

                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{recording.title}</p>

                    <p className="text-sm text-(--text-secondary)">
                      {recording.space?.name ?? "Personal"}
                      {recording.deletedAt &&
                        ` · eliminada ${timeAgo(recording.deletedAt)}`}
                    </p>

                    <p
                      className={`text-sm ${
                        left <= 7 ? "text-red-600" : "text-(--text-secondary)"
                      }`}
                    >
                      Se borra en {left} {left === 1 ? "día" : "días"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    icon={History}
                    disabled={busyId(recording.id)}
                    onClick={() => restore.mutate(recording.id)}
                  >
                    Restaurar
                  </Button>

                  <Button
                    size="sm"
                    variant="secondary"
                    icon={Trash2}
                    disabled={busyId(recording.id)}
                    aria-label={`Eliminar «${recording.title}» para siempre`}
                    onClick={() => setPending({ kind: "one", recording })}
                  >
                    Eliminar
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>

        <p className="flex items-start gap-2 text-sm text-(--text-secondary)">
          <Info size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          Al restaurar una grabación vuelve a su reunión con la misma visibilidad
          que tenía.
        </p>
      </div>

      <ConfirmModal
        isOpen={pending !== null}
        danger
        title={pending?.kind === "all" ? "Vaciar la papelera" : "¿Borrar para siempre?"}
        message={
          pending?.kind === "all"
            ? `Se borrarán para siempre ${pending.items.length} ${
                pending.items.length === 1 ? "grabación" : "grabaciones"
              }. No se puede deshacer.`
            : pending?.kind === "one"
              ? `«${pending.recording.title}» se eliminará y no se podrá recuperar.`
              : ""
        }
        onClose={() => setPending(null)}
        onConfirm={confirmDelete}
      />
    </MainLayout>
  );
}
