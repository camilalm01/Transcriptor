import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../../contexts/auth/useAuth";
import PageLoader from "../../shared/components/ui/feedback/PageLoader";

interface AdminRouteProps {
  children: ReactNode;
  /** Qué mostrar a quien no es superadmin (igual que el backend: como si no existiera). */
  notFound: ReactNode;
}

/**
 * Solo el superadmin (con el 2FA ya superado: si no, no tendría sesión).
 * A cualquier otro usuario se le responde como si la ruta no existiera.
 */
export default function AdminRoute({ children, notFound }: AdminRouteProps) {
  const { isAuthenticated, loading, user } = useAuth();
  const location = useLocation();

  if (loading) {
    return <PageLoader fullScreen />;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  }

  return user?.role === "SUPERADMIN" ? children : notFound;
}
