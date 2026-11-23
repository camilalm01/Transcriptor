import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../../contexts/auth/useAuth";
import PageLoader from "../../shared/components/ui/feedback/PageLoader";
import type { UserRole } from "../../contexts/auth/authcontext";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole;
}

export default function ProtectedRoute({
  children, requiredRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, loading, role, user } = useAuth();
  const location = useLocation();

  // Mientras se recupera la sesión no se redirige: evita mandar al login por error.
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

  // El superadmin no usa la app de clases: su sitio es el panel.
  if (user?.role === "SUPERADMIN") {
    return <Navigate to="/admin" replace />;
  }

  if (requiredRole && role !== requiredRole) {
    return <Navigate to="/spaces" replace />;
  }

  return children;
}
