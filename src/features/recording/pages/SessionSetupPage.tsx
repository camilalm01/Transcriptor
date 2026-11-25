import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mic } from "lucide-react";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";
import { Control } from "../components/RecordingControls";
import Input from "../../../shared/components/ui/forms/Input";
import SetupStatusBar from "../components/SetupStatusBar";

import { useIsSimpleMode } from "../../../contexts/accessibility/useAccessibility";
import { useRecordingContext } from "../../../contexts/recording/useRecordingContext";

import { useSpaceChoice } from "../../spaces/hooks/useSpaceChoice";
import { QuotaNotice } from "../../../shared/components/ui/feedback/QuotaMeter";
import { useQuota } from "../../profile/hooks/useQuota";
import RedirectIfRecording from "../components/RedirectIfRecording";
import { cn } from "../../../shared/utils/cn";
import Select from "../../../shared/components/ui/forms/Select";
import Textarea from "../../../shared/components/ui/forms/Textarea";
import Checkbox from "../../../shared/components/ui/forms/Checkbox";

function SessionSetupContent() {
  const navigate = useNavigate();
  const isSimple = useIsSimpleMode();

  const { setSpaceId, setInviteCode, setSpaceName, setSessionTitle, setComment } =
    useRecordingContext();

  const quota = useQuota();

  const {
    spaces,
    isLoading,
    spaceId: selectedSpaceId,
    selectSpace,
    newSpaceName,
    setNewSpaceName,
    createSpace,
  } = useSpaceChoice();
  const [sessionName, setSessionName] = useState("");
  const [commentValue, setCommentValue] = useState("");
  const [hasConsent, setHasConsent] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  // En modo simple el micrófono se comprueba aquí mismo; en estándar ya se revisó antes.
  const [micReady, setMicReady] = useState(false);

  const handleContinue = async () => {
    if (!sessionName.trim() || !hasConsent) return;
    setFormError(null);
    setSessionTitle(sessionName.trim());
    setComment(commentValue);

    try {
      if (selectedSpaceId) {
        const space = spaces.find((s) => s.id === selectedSpaceId);

        if (!space) {
          setFormError("Elige una reunión de la lista o escribe el nombre de una nueva.");
          return;
        }

        setSpaceId(space.id);
        setInviteCode(space.invite?.code || null);
        setSpaceName(space.name);
      } else {
        const newSpace = await createSpace.mutateAsync(newSpaceName.trim());

        setSpaceId(newSpace.id);
        setInviteCode(newSpace.invite?.code || null);
        setSpaceName(newSpace.name);
      }

      // La grabación empieza sola al llegar a la pantalla de grabar.
      navigate("/recording/live", { state: { autostart: true } });
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "No se pudo crear la reunión.");
    }
  };

  const newSpaceActive = newSpaceName !== "";

  return (
    <MainLayout>
      <Header title={isSimple ? "Preparar grabación" : "Nueva grabación"} showBackButton />

      <div className={cn("space-y-3", isSimple ? "p-6" : "p-5")}>
        {isSimple && <SetupStatusBar onReadyChange={setMicReady} />}

        <div className="flex justify-center">
          <Control label="Grabar" tone="default">
            <Button
              round
              variant="danger"
              icon={Mic}
              aria-label="Grabar"
              loading={createSpace.isPending}
              disabled={
                !sessionName.trim() ||
                !hasConsent ||
                (isSimple && !micReady) ||
                (!selectedSpaceId && !newSpaceName.trim())
              }
              onClick={handleContinue}
            />
          </Control>
        </div>

        {formError && (
          <p role="alert" className="text-red-600">
            {formError}
          </p>
        )}

        {/* Elegir una reunión o escribir una nueva: la opción que no se usa se achica, pero sigue
            disponible para cambiar de idea. */}
        <div>
          <label
            htmlFor="existing-space"
            className={cn("font-semibold", newSpaceActive && "text-xs")}
          >
            Espacio existente
          </label>

          <Select
            id="existing-space"
            compact={newSpaceActive}
            className="mt-1"
            value={selectedSpaceId}
            onChange={(e) => selectSpace(e.target.value)}
          >
            <option value="">Seleccionar Reunion</option>

            {!isLoading && spaces.length === 0 && (
              <option value="" disabled>
                No existen Reuniones
              </option>
            )}

            {spaces.map((space) => (
              <option key={space.id} value={space.id}>
                {space.name}
              </option>
            ))}
          </Select>
        </div>

        <div className="text-center text-(--text-secondary)">— o —</div>

        <div
          className={cn(
            "rounded-2xl border border-(--border) transition-all",
            selectedSpaceId ? "p-1.5 opacity-60" : "p-4",
          )}
        >
          <label
            htmlFor="new-space"
            className={cn(
              "block font-semibold text-(--primary)",
              selectedSpaceId ? "mb-0.5 text-xs" : "mb-3",
            )}
          >
            Nuevo Espacio
          </label>

          <Input
            id="new-space"
            className={cn("border-(--primary) bg-(--surface)", selectedSpaceId && "h-8! text-xs!")}
            value={newSpaceName}
            onChange={(e) => setNewSpaceName(e.target.value)}
            placeholder="Nombre del espacio"
          />
        </div>

        <div>
          <label htmlFor="session-name" className="font-semibold">
            Nombre de la grabación
          </label>

          <Input
            id="session-name"
            className="border-(--border) bg-(--surface)"
            value={sessionName}
            onChange={(e) => setSessionName(e.target.value)}
            placeholder="Ej: Clase 1"
          />
        </div>

        <div>
          <label htmlFor="session-comment" className="font-semibold">
            Descripción (opcional)
          </label>

          <Textarea
            id="session-comment"
            rows={2}
            className="mt-2 h-16 resize-none rounded-xl"
            value={commentValue}
            onChange={(e) => setCommentValue(e.target.value)}
          />
        </div>

        <Checkbox checked={hasConsent} onChange={(e) => setHasConsent(e.target.checked)}>
          <span>Tengo autorización para grabar y procesar este contenido.</span>
        </Checkbox>

        {quota && <QuotaNotice quota={quota} />}
      </div>
    </MainLayout>
  );
}

export default function SessionSetupPage() {
  return (
    <RedirectIfRecording>
      <SessionSetupContent />
    </RedirectIfRecording>
  );
}
