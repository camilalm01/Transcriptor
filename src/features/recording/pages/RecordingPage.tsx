import { useState } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";

import { useAccessibility } from "../../../contexts/accessibility/useAccessibility";
import { useRecording } from "../hooks/useRecording";
import { useRecordingContext } from "../../../contexts/recording/useRecordingContext";

import MeetingCodeCard from "../components/InviteCodeCard";
import InviteModal from "../../spaces/components/InviteModal";
import { useSpace } from "../../spaces/hooks/useSpace";
import RecordingControls from "../components/RecordingControls";
import RecordingTimer from "../components/RecordingTimer";
import RecordingStatus from "../components/RecordingStatus";
import type { RecordingState } from "../components/RecordingStatus";
import { speak } from "../../../shared/utils/speak";

export default function RecordingPage() {

    const navigate = useNavigate();
    const { settings } = useAccessibility();
    const isSimple =
        settings.navigationMode === "simple";

    const { recording: recordingData } = useRecordingContext();

    const [qrOpen, setQrOpen] = useState(false);
    const { data: space } = useSpace(recordingData.spaceId ?? undefined);

    const {
        recording,
        paused,
        stopping,
        error,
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
        <MainLayout>
            <Header
                title={
                    recordingData.spaceName ??
                    "Grabación"}
                showBackButton
            />

            <div
                className={` space-y-6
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
                    />
                )}

                <RecordingTimer
                    seconds={elapsedSeconds}
                    isSimple={isSimple}
                />

                <RecordingControls
                    recording={recording}
                    paused={paused}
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

                {error && (
                    <p role="alert" className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-800">
                        {error}
                    </p>
                )}
            </div>
            {space && qrOpen && (
                <InviteModal
                    space={space}
                    isOpen
                    onClose={() => setQrOpen(false)}
                />
            )}
        </MainLayout>
    );
}