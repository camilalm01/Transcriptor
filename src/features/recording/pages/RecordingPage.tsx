import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";

import { useAccessibility } from "../../../contexts/accessibility/useAccessibility";
import { useRecording } from "../hooks/useRecording";
import { useRecordingContext } from "../../../contexts/recording/useRecordingContext";

import MeetingCodeCard from "../components/InviteCodeCard";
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

export default function RecordingPage() {

    const navigate = useNavigate();
    const { settings } = useAccessibility();
    const isSimple =
        settings.navigationMode === "simple";

    const { recording: recordingData } = useRecordingContext();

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
    } = useRecording();

    const handleStop = () => {
        stopRecording(() => {
            // La página siguiente se abre al instante: el aviso se dice aquí
            speak("Grabación detenida");
            navigate("/recording/saved");
        });
    };

    const state: RecordingState = stopping
        ? "stopping"
        : paused
            ? "paused"
            : "recording";

    return (
        // La pantalla de grabación tiene su propio fondo ("en vivo") en los tres
        // temas: se cambia --background solo aquí; tarjetas y barra no cambian.
        <div className="[--background:var(--live-bg)]">
        <MainLayout>
            <Header
                title={
                    recordingData.spaceName ??
                    "Grabación"}
                showBackButton
                tone="live"
            />

            <div
                className={` space-y-6 text-(--live-text)
                    ${isSimple
                        ? "p-6"
                        : "p-5"
                    }
                `}
            >
                {recordingData.inviteCode && (
                    <MeetingCodeCard
                        code={recordingData.inviteCode}
                        onShowQr={space ? () => setQrOpen(true) : undefined}
                        onShowUsers={space ? () => setUsersOpen(true) : undefined}
                        pendingCount={pendingMembers.length}
                    />
                )}

                <RecordingTimer
                    seconds={elapsedSeconds}
                    isSimple={isSimple}
                />

                {recording && (
                    <AudioLevels levels={levels} active={!paused && !stopping} />
                )}

                {missingData && !recording && (
                    <p role="alert" className="rounded-2xl border border-orange-300 bg-orange-50 p-4 text-orange-800">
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
                    onStart={startRecording}
                    onPause={pauseRecording}
                    onResume={resumeRecording}
                    onStop={handleStop}
                />

                {recording && (
                    <RecordingStatus
                        state={state}
                        pendingChunks={pendingChunks}
                    />
                )}

                {recording && (!online || retrying) && (
                    <p role="status" className="rounded-2xl border border-orange-300 bg-orange-50 p-4 text-orange-800">
                        {online
                            ? "Reintentando enviar el audio. Sigue grabando: nada se pierde."
                            : "Sin conexión. Sigue grabando: el audio se enviará al volver internet."}
                    </p>
                )}

                {warning && !error && (
                    <p role="status" className="rounded-2xl border border-orange-300 bg-orange-50 p-4 text-orange-800">
                        {warning}
                    </p>
                )}

                {error && (
                    <p role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-800">
                        {error}
                    </p>
                )}
            </div>
            {space && usersOpen && (
                <MembersModal
                    spaceId={space.id}
                    isOpen
                    onClose={() => setUsersOpen(false)}
                />
            )}
            {space && qrOpen && (
                <InviteModal
                    space={space}
                    isOpen
                    onClose={() => setQrOpen(false)}
                />
            )}
        </MainLayout>
        </div>
    );
}