import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";

import { useAuth } from "../../contexts/auth/useAuth";
import PageLoader from "../../shared/components/ui/feedback/PageLoader";

/** Deja pasar solo con la sesión iniciada; si no, manda al login y recuerda a dónde iba. */
export default function RequireSession({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  // Mientras se recupera la sesión no se redirige: evita mandar al login por error.
  if (loading) return <PageLoader fullScreen />;

  if (!isAuthenticated) {
    return <Navigate to="/" replace state={{ from: `${location.pathname}${location.search}` }} />;
  }

  return children;
}
