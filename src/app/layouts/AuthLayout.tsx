import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

/** Pantallas de acceso: contenido centrado, ancho de celular y zonas seguras. */
export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div
      className="
        flex min-h-dvh items-center justify-center bg-app text-app
        px-4 py-6
        pt-[max(1.5rem,env(safe-area-inset-top))]
        pb-[max(1.5rem,env(safe-area-inset-bottom))]
      "
    >
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
