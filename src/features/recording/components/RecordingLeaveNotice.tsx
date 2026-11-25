import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

import { useToast } from "../../../contexts/toast/useToast";
import { useRecorderActive } from "../hooks/useRecorderActive";

const LIVE_PATH = "/recording/live";

/** Al salir de la pantalla de grabar con la grabación en curso, avisa cómo volver a ella. */
export default function RecordingLeaveNotice() {
  const { pathname } = useLocation();
  const active = useRecorderActive();
  const toast = useToast();
  const previous = useRef(pathname);

  useEffect(() => {
    const cameFromLive = previous.current === LIVE_PATH;
    previous.current = pathname;

    if (cameFromLive && pathname !== LIVE_PATH && active) {
      toast({
        tone: "info",
        title: "Tu grabación sigue en curso",
        body: "Puedes volver a ella desde la pestaña Grabar.",
      });
    }
  }, [pathname, active, toast]);

  return null;
}
