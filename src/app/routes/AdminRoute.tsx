import type { ReactNode } from "react";

import { useAuth } from "../../contexts/auth/useAuth";
import RequireSession from "./RequireSession";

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
  const { user } = useAuth();

  return <RequireSession>{user?.role === "SUPERADMIN" ? children : notFound}</RequireSession>;
}
