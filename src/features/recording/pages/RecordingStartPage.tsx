import { useNavigate, useSearchParams } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";

import { useAccessibility } from "../../../contexts/accessibility/useAccessibility";
import { useMicrophone } from "../hooks/useMicrophone";

import MicrophoneStatusCard from "../components/MicrophoneStatusCard";
import RecordingReminderCard from "../components/RecordingReminderCard";

export default function RecordingStartPage() {
    const navigate = useNavigate();
    const [params] = useSearchParams();

    // Si se llegó desde una reunión, esa reunión viaja hasta la pantalla de preparar la grabación.
    const spaceId = params.get("spaceId");
    const query = spaceId ? `?spaceId=${encodeURIComponent(spaceId)}` : "";
    const { settings } = useAccessibility();
    const {
        ready,
        loading,
        error,
        requestMicrophone,
    } = useMicrophone();
    const isSimple =
        settings.navigationMode ===
        "simple";

    return (
        <MainLayout>
            <Header
                title="Volver"
                showBackButton
            />

            <div
                className={`space-y-6
                    ${isSimple
                        ? "p-6"
                        : "p-5"
                    }
                `}
            >
                <p
                    className={` text-(--text-secondary) text-center justify-center
                        ${isSimple
                            ? "text-base"
                            : "text-sm"
                        }
                    `}
                >
                    Recuerda que para iniciar la grabación necesitas que tu micrófono
                    esté conectado y funcionando.
                </p>

                <MicrophoneStatusCard
                    ready={ready}
                    loading={loading}
                    error={error}
                    onRetry={requestMicrophone}
                />

                <Button
                    fullWidth
                    size="lg"
                    disabled={!ready}
                    variant="danger"
                    onClick={() => navigate(`/recording/setup${query}`)}
                >
                    Iniciar grabación
                </Button>
        
                <Button
                    fullWidth
                    size="lg"
                    variant="secondary"
                    onClick={() =>
                        navigate(-1)
                    }
                >
                    Cancelar
                </Button>

                <RecordingReminderCard
                    isSimple={isSimple}
                />
            </div>
        </MainLayout>
    );
}