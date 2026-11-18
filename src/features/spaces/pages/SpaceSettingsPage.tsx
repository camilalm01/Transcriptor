import { useState } from "react";
import { LogOut } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import ConfirmModal from "../../../shared/components/ui/modals/ConfirmModal";
import { timeAgo } from "../../../shared/utils/format";
import ColorPicker from "../components/ColorPicker";
import FavoriteButton from "../components/FavoriteButton";
import { useSpace } from "../hooks/useSpace";
import { useSpaceActions, useSpaceSettings } from "../hooks/useSpaceActions";
import { useMemberEvents, useSpaceColor } from "../hooks/useSpacePreferences";
import { spacesService } from "../services/spacesService";
import type { MembershipEventType, SpaceSettings } from "../types/spaces.types";

const EVENT_LABEL: Record<MembershipEventType, string> = {
  JOIN_REQUESTED: "pidió unirse",
  APPROVED: "fue aprobado",
  REJECTED: "fue rechazado",
  REMOVED: "fue expulsado",
  BLOCKED: "fue bloqueado",
  UNBLOCKED: "fue desbloqueado",
  LEFT: "salió",
};

const SWITCHES: {
  key: Exclude<keyof SpaceSettings, "glossary">;
  label: string;
  description: string;
}[] = [
  {
    key: "liveCaptions",
    label: "Subtítulos en vivo",
    description: "Los miembros pueden leer la clase mientras ocurre.",
  },
  {
    key: "showTranscript",
    label: "Transcripción completa",
    description: "Si se apaga, los miembros solo ven el resumen.",
  },
  {
    key: "allowExport",
    label: "Permitir descargas",
    description: "Los miembros pueden bajar PDF, TXT y subtítulos.",
  },
  {
    key: "autoPublish",
    label: "Publicar automáticamente",
    description: "Las grabaciones nuevas quedan visibles para los miembros.",
  },
];

/** Ajustes de una reunión: personales (color, favorito) y, para el dueño, los de la reunión. */
export default function SpaceSettingsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { spaceId = "" } = useParams();

  const { data: space, isLoading, error } = useSpace(spaceId);

  const isOwner = space?.myRole === "OWNER";

  const settings = useSpaceSettings(spaceId);
  const { updateSpace } = useSpaceActions();
  const color = useSpaceColor();
  const events = useMemberEvents(spaceId, isOwner);

  const leave = useMutation({
    mutationFn: () => spacesService.leave(spaceId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["spaces"] });
      queryClient.invalidateQueries({ queryKey: ["meetings"] });
      navigate("/spaces", { replace: true });
    },
  });

  const [name, setName] = useState<string | null>(null);
  const [description, setDescription] = useState<string | null>(null);
  const [glossary, setGlossary] = useState<string | null>(null);
  const [confirmLeave, setConfirmLeave] = useState(false);

  if (isLoading) {
    return (
      <MainLayout>
        <Header title="Ajustes" showBackButton />
        <p role="status" className="p-5">Cargando...</p>
      </MainLayout>
    );
  }

  if (error || !space) {
    return (
      <MainLayout>
        <Header title="Ajustes" showBackButton />
        <p role="alert" className="p-5 text-red-600">
          {error?.message ?? "No se encontró la reunión."}
        </p>
      </MainLayout>
    );
  }

  const currentName = name ?? space.name;
  const currentDescription = description ?? space.description ?? "";
  const glossaryText = glossary ?? (space.settings.glossary ?? []).join("\n");

  const detailsChanged =
    currentName.trim() !== space.name ||
    currentDescription !== (space.description ?? "");

  const glossaryChanged = glossaryText !== (space.settings.glossary ?? []).join("\n");

  const actionError =
    settings.error ?? updateSpace.error ?? color.error ?? leave.error;

  return (
    <MainLayout>
      <Header title={`Ajustes · ${space.name}`} showBackButton />

      <div className="space-y-6 p-5">
        {actionError && (
          <p role="alert" className="text-red-600">
            {actionError.message}
          </p>
        )}

        {/* Personal: cada usuario ve su propio color y sus favoritos */}
        <section className="space-y-4 rounded-2xl border border-(--border) bg-(--surface) p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-bold">Para mí</h2>

            <FavoriteButton space={space} />
          </div>

          <ColorPicker
            value={space.color ?? "blue"}
            disabled={color.isPending}
            onChange={(c) => color.mutate({ id: space.id, color: c })}
          />

          <p className="text-sm text-(--text-secondary)">
            El color y los favoritos son solo tuyos: no cambian lo que ven los demás.
          </p>
        </section>

        {isOwner ? (
          <>
            <section className="space-y-4 rounded-2xl border border-(--border) bg-(--surface) p-4">
              <h2 className="text-lg font-bold">Datos de la reunión</h2>

              <div className="space-y-2">
                <label htmlFor="space-name" className="font-semibold">
                  Nombre
                </label>

                <Input
                  id="space-name"
                  value={currentName}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="space-description" className="font-semibold">
                  Descripción
                </label>

                <textarea
                  id="space-description"
                  rows={3}
                  value={currentDescription}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-2xl border border-(--border) bg-(--surface) p-3"
                />
              </div>

              <Button
                loading={updateSpace.isPending}
                disabled={!detailsChanged || currentName.trim().length < 1}
                onClick={() =>
                  updateSpace.mutate(
                    {
                      id: space.id,
                      data: {
                        name: currentName.trim(),
                        description: currentDescription,
                      },
                    },
                    {
                      onSuccess: () => {
                        setName(null);
                        setDescription(null);
                      },
                    }
                  )
                }
              >
                Guardar datos
              </Button>
            </section>

            <section className="space-y-3 rounded-2xl border border-(--border) bg-(--surface) p-4">
              <h2 className="text-lg font-bold">Qué pueden hacer los miembros</h2>

              {SWITCHES.map(({ key, label, description: help }) => (
                <label key={key} className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    role="switch"
                    className="mt-1 h-5 w-5"
                    checked={space.settings[key] ?? true}
                    disabled={settings.isPending}
                    onChange={(e) => settings.mutate({ [key]: e.target.checked })}
                  />

                  <span>
                    <strong>{label}</strong>
                    <span className="block text-sm text-(--text-secondary)">{help}</span>
                  </span>
                </label>
              ))}
            </section>

            <section className="space-y-3 rounded-2xl border border-(--border) bg-(--surface) p-4">
              <h2 className="text-lg font-bold">Glosario</h2>

              <p className="text-sm text-(--text-secondary)">
                Términos técnicos o nombres propios, uno por línea. Mejoran la
                transcripción y el resumen.
              </p>

              <textarea
                rows={5}
                value={glossaryText}
                aria-label="Glosario, un término por línea"
                onChange={(e) => setGlossary(e.target.value)}
                className="w-full rounded-2xl border border-(--border) bg-(--surface) p-3"
              />

              <Button
                loading={settings.isPending}
                disabled={!glossaryChanged}
                onClick={() =>
                  settings.mutate(
                    {
                      glossary: glossaryText
                        .split("\n")
                        .map((t) => t.trim())
                        .filter(Boolean),
                    },
                    { onSuccess: () => setGlossary(null) }
                  )
                }
              >
                Guardar glosario
              </Button>
            </section>

            <section className="space-y-3 rounded-2xl border border-(--border) bg-(--surface) p-4">
              <h2 className="text-lg font-bold">Historial de miembros</h2>

              {events.isLoading && <p role="status">Cargando historial...</p>}

              {events.data?.length === 0 && (
                <p className="text-(--text-secondary)">Aún no hay movimientos.</p>
              )}

              <ul className="space-y-2">
                {events.data?.map((event, i) => (
                  <li key={`${event.at}-${i}`} className="text-sm">
                    <strong>{event.user?.name ?? "Alguien"}</strong>{" "}
                    {EVENT_LABEL[event.type]}
                    {event.actor?.name && event.actor.id !== event.user?.id
                      ? ` (por ${event.actor.name})`
                      : ""}
                    <span className="text-(--text-secondary)"> · {timeAgo(event.at)}</span>
                  </li>
                ))}
              </ul>

              <Button
                variant="secondary"
                onClick={() => navigate(`/spaces/${space.id}/members`)}
              >
                Gestionar miembros
              </Button>
            </section>
          </>
        ) : (
          <Button
            fullWidth
            variant="danger"
            icon={LogOut}
            onClick={() => setConfirmLeave(true)}
          >
            Abandonar reunión
          </Button>
        )}
      </div>

      <ConfirmModal
        isOpen={confirmLeave}
        danger
        title={`¿Salir de ${space.name}?`}
        message="Dejarás de ver sus grabaciones. Tendrás que pedir acceso de nuevo."
        onClose={() => setConfirmLeave(false)}
        onConfirm={() => {
          setConfirmLeave(false);
          leave.mutate();
        }}
      />
    </MainLayout>
  );
}
