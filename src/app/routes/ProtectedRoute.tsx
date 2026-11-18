import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../../contexts/auth/useAuth";
import type { UserRole } from "../../contexts/auth/authcontext";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole;
}

export default function ProtectedRoute({
  children, requiredRole,
}: ProtectedRouteProps) {
  const { isAuthenticated, loading,role } = useAuth();
  const location = useLocation();

  // Mientras se recupera la sesión no se redirige: evita mandar al login por error.
  if (loading) 
    return 
      <div
        role="status"
        aria-live="polite"
        className="min-h-dvh flex items-center justify-center"
      >
        Cargando...
      </div>;
  
  if (!isAuthenticated) 
    return 
      <Navigate
        to="/"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />;

    if (requiredRole && role !== requiredRole) 
      return <Navigate to="/spaces" replace />;

  return children;
}
