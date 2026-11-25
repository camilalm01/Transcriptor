import { Accessibility, FolderOpen, Mic, Radio, Upload, User } from "lucide-react";

import NavItem from "./NavItem";
import { useAuth } from "../../../../contexts/auth/useAuth";
import { useLiveRecordings } from "../../../../features/live/hooks/useLiveRecordings";
import { useRecorderActive } from "../../../../features/recording/hooks/useRecorderActive";
import { useIsSimpleMode } from "../../../../contexts/accessibility/useAccessibility";

/** Detalle, transcripción y resumen de una grabación pertenecen a "Reuniones". */
const MEETING_ROUTES = [
  /^\/recordings\/[^/]+\/(details|transcript|summary|visibility)$/,
  /^\/trash$/,
];
/** Toda la experiencia de grabación mantiene activo el acceso "Grabar". */
const RECORDING_ROUTES = [/^\/recording\/(start|setup|live|saved)$/];

/**
 * Barra inferior fija. El orador graba y sube audios; el espectador sigue en vivo.
 * Respeta la zona segura inferior (barra de gestos) de los celulares.
 */
export default function Navbar() {
  const { role } = useAuth();
  const isSimple = useIsSimpleMode();
  // La grabación sigue aunque se cambie de pantalla: "Grabar" lleva de vuelta a ella.
  const recordingActive = useRecorderActive();

  // Solo el espectador sigue clases en vivo; el aviso llega por WebSocket y el sondeo es respaldo.
  const { data: liveNow = [] } = useLiveRecordings(undefined, {
    enabled: role === "viewer",
    pollMs: 30_000,
  });

  return (
    <nav
      aria-label="Navegación principal"
      className="fixed inset-x-0 bottom-0 z-40 flex border-t border-(--border) bg-(--surface) pb-[env(safe-area-inset-bottom)]"
    >
      {role === "speaker" ? (
        <>
          <NavItem
            to={recordingActive ? "/recording/live" : "/recording/start"}
            icon={Mic}
            label="Grabar"
            alsoActiveFor={RECORDING_ROUTES}
          />
          {!isSimple && (
            <NavItem to="/recording/upload" icon={Upload} label="Transcribir archivo" />
          )}
          <NavItem
            to="/spaces"
            icon={FolderOpen}
            label="Reuniones"
            alsoActiveFor={MEETING_ROUTES}
          />
        </>
      ) : (
        <>
          <NavItem to="/live" icon={Radio} label="En vivo" badge={liveNow.length} />
          <NavItem
            to="/spaces"
            icon={FolderOpen}
            label="Reuniones"
            alsoActiveFor={MEETING_ROUTES}
          />
        </>
      )}

      {!isSimple && <NavItem to="/accessibility" icon={Accessibility} label="Accesibilidad" />}
      <NavItem to="/profile" icon={User} label="Perfil" />
    </nav>
  );
}