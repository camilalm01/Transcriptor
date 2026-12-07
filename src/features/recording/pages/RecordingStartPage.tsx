import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";

import { useIsSimpleMode } from "../../../contexts/accessibility/useAccessibility";
import { useMicrophone } from "../hooks/useMicrophone";

import MicrophoneStatusCard from "../components/MicrophoneStatusCard";
import RecordingReminderCard from "../components/RecordingReminderCard";
import RedirectIfRecording from "../components/RedirectIfRecording";
import { Mic } from "lucide-react";

function RecordingStartContent() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  // Si se llegó desde un espacio, ese espacio viaja hasta la pantalla de preparar la grabación.
  const spaceId = params.get("spaceId");
  const query = spaceId ? `?spaceId=${encodeURIComponent(spaceId)}` : "";
  const { ready, loading, error, requestMicrophone } = useMicrophone();

  return (
    <MainLayout>
      <Header title="Grabar"/>

      <div className="space-y-2 p-4">
        <p className="text-center text-sm text-(--text-secondary)">
          Recuerda que para iniciar la grabación necesitas que tu micrófono esté conectado y
          funcionando.
        </p>

        <MicrophoneStatusCard
          ready={ready}
          loading={loading}
          error={error}
          onRetry={requestMicrophone}
        />

        <div className="flex justify-center">
          <Button
            round
            aria-label="Grabar"
            icon={Mic}
            disabled={!ready}
            variant="danger"
            onClick={() => navigate(`/recording/setup${query}`)}
          />
        </div>       

        <RecordingReminderCard />
      </div>
    </MainLayout>
  );
}

/**
 * Modo simple: sin pantalla intermedia. El micrófono y el límite de tiempo
 * se muestran en "Preparar grabación", así que se salta directo allí.
 */
export default function RecordingStartPage() {
  const isSimple = useIsSimpleMode();
  const { search } = useLocation();

  if (isSimple) {
    return <Navigate to={`/recording/setup${search}`} replace />;
  }

  return (
    <RedirectIfRecording>
      <RecordingStartContent />
    </RedirectIfRecording>
  );
}