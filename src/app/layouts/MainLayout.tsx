import type { ReactNode } from "react";

import Navbar from "../../shared/components/ui/navigation/Navbar";
import EmailVerificationBanner from "../../features/auth/components/EmailVerificationBanner";

interface MainLayoutProps {
  children: ReactNode;
}

/**
 * Estructura de las pantallas con barra inferior. El `main` deja espacio para la
 * barra (más la zona segura) y el encabezado de cada pantalla es `sticky`.
 */
export default function MainLayout({ children }: MainLayoutProps) {
  return (
    <div className="min-h-dvh bg-app text-app">
      <EmailVerificationBanner />

      <main className="pb-[calc(6rem+env(safe-area-inset-bottom))]">
        {children}
      </main>

      <Navbar />
    </div>
  );
}
