import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

import { useAuth } from "../../contexts/auth/useAuth";
import type { UserRole } from "../../contexts/auth/authcontext";
import RequireSession from "./RequireSession";

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole;
}

export default function ProtectedRoute({ children, requiredRole }: ProtectedRouteProps) {
  const { role, user } = useAuth();

  // El superadmin no usa la app de clases: su sitio es el panel.
  if (user?.role === "SUPERADMIN") {
    return (
      <RequireSession>
        <Navigate to="/admin" replace />
      </RequireSession>
    );
  }

  return (
    <RequireSession>
      {requiredRole && role !== requiredRole ? <Navigate to="/spaces" replace /> : children}
    </RequireSession>
  );
}
