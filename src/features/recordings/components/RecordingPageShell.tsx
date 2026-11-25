import type { ReactNode } from "react";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";

interface Props {
  title: string;
  /** Iconos a la derecha del título. */
  headerActions?: ReactNode;
  children: ReactNode;
}

/** Marco de las pantallas de una grabación (detalle, resumen, transcripción): barra, título y columna. */
export default function RecordingPageShell({ title, headerActions, children }: Props) {
  return (
    <MainLayout>
      <div className="mx-auto max-w-5xl space-y-3 p-5">
        <Header title={title} showBackButton rightActions={headerActions} />
        {children}
      </div>
    </MainLayout>
  );
}
