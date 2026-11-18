import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import LiveNowList from "../components/LiveNowList";

/** Pestaña "En vivo" del espectador: las clases que se están grabando ahora (se actualiza sola). */
export default function LiveNowPage() {
  return (
    <MainLayout>
      <Header title="En vivo" />

      <div className="space-y-4 p-4">
        <p className="text-center text-sm text-(--text-secondary)">
          Clases de tus reuniones que se están grabando ahora. La lista se actualiza sola.
        </p>

        <LiveNowList emptyMessage="No hay clases en vivo en este momento." />
      </div>
    </MainLayout>
  );
}
