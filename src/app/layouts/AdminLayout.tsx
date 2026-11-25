import { useState } from "react";
import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/auth/useAuth";
import { useAdminQueues } from "../../features/admin/hooks/useAdmin";
import { queueTotals } from "../../features/admin/utils/adminLabels";
import { cn } from "../../shared/utils/cn";

const ADMIN_TABS = [
  { to: "/admin", label: "Métricas", end: true },
  { to: "/admin/usuarios", label: "Usuarios" },
  { to: "/admin/espacios", label: "Espacios" },
  { to: "/admin/grabaciones", label: "Grabaciones" },
  { to: "/admin/auditoria", label: "Auditoría" },
  { to: "/admin/colas", label: "Colas" },
] as const;

interface AdminLayoutProps {
  children: ReactNode;
}

/** Estructura del panel del superadmin: barra superior con las secciones y "Cerrar sesión". */
export default function AdminLayout({ children }: AdminLayoutProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [closing, setClosing] = useState(false);
  const queues = useAdminQueues(15_000);

  // Insignia roja en "Colas" si algo falló.
  const failed = queues.data ? queueTotals(queues.data).failed : 0;

  const handleLogout = async () => {
    setClosing(true);

    try {
      await logout();
      navigate("/", { replace: true });
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="min-h-dvh bg-app text-app">
      <header className="border-b border-(--border) bg-(--surface)">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="font-bold">Panel de administración</p>
            <p className="text-sm text-(--text-secondary)">{user?.name}</p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={closing}
            className="rounded-xl border border-(--border) px-4 py-2 font-semibold hover:bg-(--surface-hover) disabled:opacity-50"
          >
            {closing ? "Cerrando sesión..." : "Cerrar sesión"}
          </button>
        </div>

        <nav
          aria-label="Secciones del panel"
          className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4"
        >
          {ADMIN_TABS.map((t) => (
            <NavLink
              key={t.to}
              to={t.to}
              end={"end" in t ? t.end : false}
              className={({ isActive }) =>
                cn(
                  "whitespace-nowrap border-b-2 px-3 py-2 font-semibold",
                  isActive
                    ? "border-(--primary) text-(--primary)"
                    : "border-transparent text-(--text-secondary) hover:text-app",
                )
              }
            >
              {t.label}
              {t.to === "/admin/colas" && failed > 0 && (
                <span
                  aria-label={`${failed} trabajos fallidos`}
                  className="ml-2 rounded-full bg-(--danger) px-2 py-0.5 text-xs text-(--text-on-danger)"
                >
                  {failed}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl p-4">{children}</main>
    </div>
  );
}
