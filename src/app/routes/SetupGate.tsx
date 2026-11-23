import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

import { useAccessibility } from "../../contexts/accessibility/useAccessibility";

/** Hasta que se haga la configuración inicial de accesibilidad, no se llega a la pantalla de rol. */
export default function SetupGate({ children }: { children: ReactNode }) {
  const { settings } = useAccessibility();

  return settings.configured ? children : <Navigate to="/setup" replace />;
}
