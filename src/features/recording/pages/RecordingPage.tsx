import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";

import { useIsSimpleMode } from "../../../contexts/accessibility/useAccessibility";
import { useRecording } from "../hooks/useRecording";
import { useRecordingContext } from "../../../contexts/recording/useRecordingContext";

import MeetingCodeCard from "../components/MeetingCodeCard";
import InviteModal from "../../spaces/components/InviteModal";
import MembersModal from "../../spaces/components/MembersModal";
import { useMembers } from "../../spaces/hooks/useSpaceActions";
import { useSpace } from "../../spaces/hooks/useSpace";
import RecordingControls from "../components/RecordingControls";
import RecordingTimer from "../components/RecordingTimer";
import RecordingStatus from "../components/RecordingStatus";
import type { RecordingState } from "../components/RecordingStatus";
import AudioLevels from "../components/AudioLevels";
import { speak } from "../../../shared/utils/speak";
import { useToast } from "../../../contexts/toast/useToast";
import StopRecordingModal from "../components/StopRecordingModal";

export default function RecordingPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const toast = useToast();
  const isSimple = useIsSimpleMode();

  const { recording: recordingData, clearRecording } = useRecordingContext();

  const [qrOpen, setQrOpen] = useState(false);
  const [usersOpen, setUsersOpen] = useState(false);
  const { data: space } = useSpace(recordingData.spaceId ?? undefined);

  // Número de solicitudes por responder (se actualiza solo cuando llega una por el socket).
  const { data: pendingMembers = [] } = useMembers(recordingData.spaceId ?? "", "PENDING");

  const {
    recording,
    paused,
    stopping,
    starting,
    error,
    warning,
    online,
    retrying,
    levels,
    missingData,
    pendingChunks,

    elapsedSeconds,

    startRecording,
    pauseRecording,
    resumeRecording,
    stopRecording,
    discardRecording,
  } = useRecording();

  // Se llega desde "Preparar grabación" (o "Grabar otra") con la orden de empezar al entrar.
  const autostart = useRef((location.state as { autostart?: boolean } | null)?.autostart === true);
  const wasRecording = useRef(recording || starting);
  const [stopOpen, setStopOpen] = useState(false);
  // Si la persona ya estaba en pausa cuando pulsó Detener, "Seguir grabando" no reanuda.
  const pausedBeforeStop = useRef(false);

  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    if (autostart.current) {
      // La orden se usa una vez: recargar la página no debe empezar otra grabación.
      navigate(location.pathname, { replace: true, state: null });
      void startRecording();
      return;
    }

    // Entrar aquí sin grabar ni haber pedido empezar: se vuelve a preparar la grabación.
    if (!wasRecording.current) {
      navigate("/recording/setup", { replace: true });
    }
  }, [navigate, location.pathname, startRecording]);

  // Detener primero pausa (no se pierde nada) y pregunta si se guarda o se cancela.
  const handleStop = async () => {
    pausedBeforeStop.current = paused;
    await pauseRecording();
    setStopOpen(true);
  };

  const handleContinue = () => {
    setStopOpen(false);
    if (!pausedBeforeStop.current) resumeRecording();
  };

  const handleDiscard = async () => {
    setStopOpen(false);
    const cleaned = await discardRecording();

    speak("Grabación cancelada");
    toast(
      cleaned
        ? { tone: "success", title: "Grabación cancelada", body: "No se subió nada a la reunión." }
        : {
            tone: "error",
            title: "Grabación cancelada",
            body: "No se pudo borrar del servidor. Elimínala desde la reunión si aparece.",
          },
    );

    clearRecording();
    navigate("/recording/start", { replace: true });
  };

  const handleSave = () => {
    setStopOpen(false);
    stopRecording(() => {
      // La página siguiente se abre al instante: el aviso se dice aquí
      speak("Grabación detenida");
      navigate("/recording/saved");
    });
  };

  const state: RecordingState = stopping ? "stopping" : paused ? "paused" : "recording";

  return (
    // La pantalla de grabación tiene su propio fondo ("en vivo") en los tres
    // temas: se cambia --background solo aquí; tarjetas y barra no cambian.
    <div className="[--background:var(--live-bg)]">
      <MainLayout>
        <Header title={recordingData.spaceName ?? "Grabación"} tone="live" />

        <div className={`space-y-3 text-(--live-text) ${isSimple ? "p-6" : "p-5"}`}>
          <RecordingTimer seconds={elapsedSeconds} isSimple={isSimple} />

          {recording && <AudioLevels levels={levels} active={!paused && !stopping} />}

          {missingData && !recording && (
            <p
              role="alert"
              className="rounded-2xl border border-orange-300 bg-orange-50 p-4 text-orange-800"
            >
              Falta elegir la reunión y el título de la grabación.{" "}
              <Link to="/recording/setup" className="font-semibold underline">
                Configurar grabación
              </Link>
            </p>
          )}

          <RecordingControls
            recording={recording}
            paused={paused}
            starting={starting}
            stopping={stopping}
            canRetry={Boolean(error) && !missingData}
            onStart={startRecording}
            onPause={pauseRecording}
            onResume={resumeRecording}
            onStop={handleStop}
          />
          {recording && <RecordingStatus state={state} pendingChunks={pendingChunks} />}

          {recording && (!online || retrying) && (
            <p
              role="status"
              className="rounded-2xl border border-orange-300 bg-orange-50 p-4 text-orange-800"
            >
              {online
                ? "Reintentando enviar el audio. Sigue grabando: nada se pierde."
                : "Sin conexión. Sigue grabando: el audio se enviará al volver internet."}
            </p>
          )}
          {recordingData.inviteCode && (
            <MeetingCodeCard
              code={recordingData.inviteCode}
              onShowQr={space ? () => setQrOpen(true) : undefined}
              onShowUsers={space ? () => setUsersOpen(true) : undefined}
              pendingCount={pendingMembers.length}
            />
          )}

          {warning && !error && (
            <p
              role="status"
              className="rounded-2xl border border-orange-300 bg-orange-50 p-4 text-orange-800"
            >
              {warning}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-800"
            >
              {error}
            </p>
          )}
        </div>
        <StopRecordingModal
          isOpen={stopOpen}
          onContinue={handleContinue}
          onSave={handleSave}
          onDiscard={() => void handleDiscard()}
        />
        {space && usersOpen && (
          <MembersModal spaceId={space.id} isOpen onClose={() => setUsersOpen(false)} />
        )}
        {space && qrOpen && <InviteModal space={space} isOpen onClose={() => setQrOpen(false)} />}
      </MainLayout>
    </div>
  );
}
