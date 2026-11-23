import { Accessibility, FolderOpen, Mic, Radio, Upload, User } from "lucide-react";

import NavItem from "./NavItem";
import { useAuth } from "../../../../contexts/auth/useAuth";
import { useLiveRecordings } from "../../../../features/live/hooks/useLiveRecordings";

/**
 * Barra inferior fija. El orador graba y sube audios; el espectador sigue en vivo.
 * Respeta la zona segura inferior (barra de gestos) de los celulares.
 */
export default function Navbar() {
  const { role } = useAuth();

  // Solo el espectador sigue clases en vivo; el aviso llega por WebSocket y el sondeo es respaldo.
  const { data: liveNow = [] } = useLiveRecordings(undefined, {
    enabled: role === "viewer",
    pollMs: 30_000,
  });

  return (
    <nav
      aria-label="Navegación principal"
      className="
        fixed inset-x-0 bottom-0 z-40 flex
        border-t border-(--border) bg-(--surface)
        pb-[env(safe-area-inset-bottom)]
      "
    >
      {role === "speaker" ? (
        <>
          <NavItem to="/recording/start" icon={Mic} label="Grabar" />
          <NavItem to="/recording/upload" icon={Upload} label="Subir" />
          <NavItem to="/spaces" icon={FolderOpen} label="Reuniones" />
        </>
      ) : (
        <>
          <NavItem to="/live" icon={Radio} label="En vivo" badge={liveNow.length} />
          <NavItem to="/spaces" icon={FolderOpen} label="Reuniones" />
        </>
      )}

      <NavItem to="/accessibility" icon={Accessibility} label="Accesibilidad" />
      <NavItem to="/profile" icon={User} label="Perfil" />
    </nav>
  );
}
