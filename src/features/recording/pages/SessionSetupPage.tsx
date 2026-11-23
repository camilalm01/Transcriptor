import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ChevronDown } from "lucide-react";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";

import { useAccessibility } from "../../../contexts/accessibility/useAccessibility";
import { useRecordingContext } from "../../../contexts/recording/useRecordingContext";

import { useAllSpaces } from "../../spaces/hooks/useSpaces";
import { useAuth } from "../../../contexts/auth/useAuth"; import { QuotaNotice } from "../../../shared/components/ui/feedback/QuotaMeter";
import { useQuota } from "../../profile/hooks/useQuota";
import { useCreateSpace } from "../../spaces/hooks/useSpaceActions";
import type { Space } from "../../spaces/types/spaces.types";

export default function SessionSetupPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const requestedSpaceId = params.get("spaceId") ?? "";

  const { settings } = useAccessibility();

  const isSimple = settings.navigationMode === "simple";

  const {
    setSpaceId,
    setInviteCode,
    setSpaceName,
    setSessionTitle,
    setComment,
  } = useRecordingContext();

  const { user } = useAuth();
  const quota = useQuota();

  const {
    data: spaces = [],
    isLoading,
  } = useAllSpaces(
    user?.id ?? "",
    "speaker"
  );
  const createSpace = useCreateSpace();

  // Lo que la persona eligió a mano (null = todavía no tocó el selector).
  const [choice, setChoice] = useState<string | null>(null);
  const [newSpaceName, setNewSpaceName] = useState("");
  const [sessionName, setSessionName] = useState("");
  const [commentValue, setCommentValue] = useState("");
  const [hasConsent, setHasConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Al venir desde una reunión, esa reunión sale elegida (solo si la persona puede grabar en ella).
  const preselectedId = spaces.some((s: Space) => s.id === requestedSpaceId) ? requestedSpaceId : "";
  const selectedSpaceId = choice ?? (newSpaceName ? "" : preselectedId);
  const setSelectedSpaceId = setChoice;

  const handleContinue = async () => {
    if (!sessionName.trim()) {
      return;
    }
    if (!hasConsent) {
      return;
    }
    setFormError(null);
    setSessionTitle(sessionName.trim());
    setComment(commentValue);

    try {
      if (selectedSpaceId) {
        const space = spaces.find(
          (s: Space) =>
            s.id === selectedSpaceId
        );

        if (!space) {
          setFormError("Elige una reunión de la lista o escribe el nombre de una nueva.");
          return;
        }

        setSpaceId(space.id);
        setInviteCode(space.invite?.code || null);
        setSpaceName(space.name);
      } else {
        const newSpace =
          await createSpace.mutateAsync(newSpaceName.trim());

        setSpaceId(newSpace.id);
        setInviteCode(
          newSpace.invite?.code || null
        );
        setSpaceName(
          newSpace.name
        );
      }

      navigate("/recording/live");
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "No se pudo crear la reunión."
      );
    }
  };

  return (
    <MainLayout>
      <Header
        title={
          isSimple
            ? "Preparar grabación"
            : "Nueva grabación"
        }
        showBackButton
      />

      <div
        className={`
          space-y-6
          ${isSimple
            ? "p-6"
            : "p-5"
          }
        `}
      >
        <div className="relative">
          <label htmlFor="existing-space" className="font-semibold">
            Espacio existente
          </label>

          <select
            id="existing-space"
            value={selectedSpaceId}
            disabled={!!newSpaceName}
            onChange={(e) => {
              const value =
                e.target.value;

              setSelectedSpaceId(
                value
              );

              if (value) {
                setNewSpaceName("");
              }
            }}
            className="
              mt-2
              w-full
              rounded-xl
              border
              border-(--border)
              bg-(--surface)
              p-4
              pr-12
              appearance-none
              disabled:opacity-50
              disabled:cursor-not-allowed
            "
          >
            <option value="">
              Seleccionar Reunion
            </option>

            {!isLoading &&
              spaces.length === 0 && (
                <option value="" disabled>
                  No existen Reuniones
                </option>
              )}

            {spaces.map((space: Space) => (
              <option
                key={space.id}
                value={space.id}
              >
                {space.name}
              </option>
            ))}
          </select>

          <ChevronDown
            size={25}
            className="
              pointer-events-none
              absolute
              right-4
              bottom-4
              text-(--text-secondary)
            "
            aria-hidden="true"
          />
        </div>

        <div
          className="
            text-center
            text-(--text-secondary)
          "
        >
          — o —
        </div>

        <div
          className={`
            rounded-2xl
            border
            border-(--border)
            p-4
            transition-opacity
            ${selectedSpaceId
              ? "opacity-50"
              : ""
            }
          `}
        >
          <p
            className="
              mb-3
              font-semibold
              text-(--primary)
            "
          >
            Nueva Reunion
          </p>

          <Input
            className="
              border-(--primary)
              bg-(--surface)
            "
            value={newSpaceName}
            disabled={!!selectedSpaceId}
            onChange={(e) => {
              if (
                selectedSpaceId
              ) {
                setSelectedSpaceId("");
              }

              setNewSpaceName(
                e.target.value
              );
            }}
            placeholder="Nombre del espacio"
          />
        </div>

        <div>
          <label htmlFor="session-name" className="font-semibold">
            Nombre de la grabación
          </label>

          <Input
            id="session-name"
            className="
              border-(--border)
              bg-(--surface)
            "
            value={sessionName}
            onChange={(e) =>
              setSessionName(
                e.target.value
              )
            }
            placeholder="Ej: Clase 1"
          />
        </div>

        <div>
          <label htmlFor="session-comment" className="font-semibold">
            Comentario
          </label>

          <textarea
            id="session-comment"
            className="
              mt-2
              h-32
              w-full
              rounded-xl
              border
              border-(--border)
              bg-(--surface)
              p-4
            "
            value={commentValue}
            onChange={(e) =>
              setCommentValue(
                e.target.value
              )
            }
          />
        </div>

        <label
          className="
            flex
            items-start
            gap-3
          "
        >
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 shrink-0"
            checked={hasConsent}
            onChange={(e) =>
              setHasConsent(
                e.target.checked
              )
            }
          />

          <span>
            Tengo autorización
            para grabar y
            procesar este
            contenido.
          </span>
        </label>

        {quota && <QuotaNotice quota={quota} />}

        {formError && (
          <p role="alert" className="text-red-600">
            {formError}
          </p>
        )}

        <Button
          fullWidth
          size="lg"
          loading={createSpace.isPending}
          disabled={
            !sessionName.trim() ||
            !hasConsent ||
            (
              !selectedSpaceId &&
              !newSpaceName.trim()
            )
          }
          onClick={handleContinue}
        >
          Continuar
        </Button>
      </div>
    </MainLayout>
  );
}