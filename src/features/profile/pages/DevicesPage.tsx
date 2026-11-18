import { Monitor, Smartphone } from "lucide-react";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";
import { deviceName, timeAgo } from "../../../shared/utils/format";
import { useSessionActions, useSessions } from "../hooks/useSessions";

/** Dispositivos con sesión abierta: cerrar uno o todos los demás. */
export default function DevicesPage() {
  const { data: sessions = [], isLoading, error } = useSessions();
  const { revoke, revokeOthers } = useSessionActions();

  const others = sessions.filter((s) => !s.current).length;
  const actionError = revoke.error ?? revokeOthers.error;

  return (
    <MainLayout>
      <Header title="Dispositivos" showBackButton />

      <div className="space-y-4 p-5">
        <p className="text-(--text-secondary)">
          Estas son las sesiones abiertas con tu cuenta. Cierra las que no reconozcas.
        </p>

        {others > 0 && (
          <Button
            variant="secondary"
            loading={revokeOthers.isPending}
            onClick={() => revokeOthers.mutate()}
          >
            Cerrar las demás
          </Button>
        )}

        {isLoading && <p role="status">Cargando dispositivos...</p>}

        {(error || actionError) && (
          <p role="alert" className="text-red-600">
            {(error ?? actionError)?.message}
          </p>
        )}

        <ul className="space-y-3">
          {sessions.map((session) => {
            const device = deviceName(session.userAgent);
            const Icon = device.mobile ? Smartphone : Monitor;

            return (
              <li
                key={session.id}
                className="flex items-center gap-3 rounded-2xl border border-(--border) bg-(--surface) p-4"
              >
                <Icon size={22} className="shrink-0" aria-hidden="true" />

                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{device.label}</p>

                  <p className="text-sm text-(--text-secondary)">
                    {session.ip} · {timeAgo(session.lastUsedAt)}
                  </p>
                </div>

                {session.current ? (
                  <span className="rounded-full bg-(--primary-surface) px-3 py-1 text-sm text-(--text)">
                    Esta sesión
                  </span>
                ) : (
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={revoke.isPending && revoke.variables === session.id}
                    onClick={() => revoke.mutate(session.id)}
                  >
                    Cerrar
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </MainLayout>
  );
}
