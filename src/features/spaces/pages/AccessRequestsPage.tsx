import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import MembershipRequests from "../components/MembershipRequests";

/** Solicitudes de acceso que el espectador envió a reuniones de otros dueños. */
export default function AccessRequestsPage() {
  return (
    <MainLayout>
      <Header title="Solicitudes de acceso" showBackButton />

      <div className="space-y-4 p-4">
        <p className="text-sm text-(--text-secondary)">
          Reuniones a las que pediste unirte. Cuando el dueño te apruebe, aparecerán en tu lista de
          reuniones.
        </p>

        <MembershipRequests emptyMessage="No tienes solicitudes pendientes." />
      </div>
    </MainLayout>
  );
}
