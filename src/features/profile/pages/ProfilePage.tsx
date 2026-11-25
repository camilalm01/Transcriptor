import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Accessibility, ChevronRight, KeyRound, MonitorSmartphone, Trash2 } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import QuotaMeter from "../../../shared/components/ui/feedback/QuotaMeter";
import { useAuth } from "../../../contexts/auth/useAuth";
import { useIsSimpleMode } from "../../../contexts/accessibility/useAccessibility";
import { useQuota } from "../hooks/useQuota";
import Button from "../../../shared/components/ui/buttons/Button";

interface Option {
  to: string;
  label: string;
  icon: LucideIcon;
  danger?: boolean;
}

const COMMON_OPTIONS: Option[] = [
  { to: "/cambiar-contrasena", label: "Cambiar contraseña", icon: KeyRound },
  { to: "/profile/devices", label: "Dispositivos vinculados", icon: MonitorSmartphone },
];

const ACCESSIBILITY_OPTION: Option = {
  to: "/accessibility/settings",
  label: "Ajustes de accesibilidad",
  icon: Accessibility,
};

const SIMPLE_ACCESSIBILITY_OPTION: Option = {
  to: "/accessibility",
  label: "Accesibilidad y modo de navegación",
  icon: Accessibility,
};

const DELETE_ACCOUNT_OPTION: Option = {
  to: "/profile/delete-account",
  label: "Eliminar cuenta",
  icon: Trash2,
  danger: true,
};

export default function ProfilePage() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const quota = useQuota();
  const isSimple = useIsSimpleMode();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    try {
      setLoading(true);
      await logout();
      navigate("/", { replace: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-4 p-4">
        <Header title="Mi perfil" />
        {quota && <QuotaMeter quota={quota} />}

        <div className="rounded-2xl border border-(--border) bg-(--surface) shadow-(--shadow-card)">
          <section aria-labelledby="personal-info" className="p-6">
            <h2 id="personal-info" className="text-lg font-semibold">
              Información personal
            </h2>

            <dl className="mt-4 space-y-4">
              <div>
                <dt className="text-sm text-(--text-secondary)">Nombre</dt>
                <dd className="font-medium wrap-break-words">{user?.name ?? "-"}</dd>
              </div>

              <div>
                <dt className="text-sm text-(--text-secondary)">Correo electrónico</dt>
                <dd className="font-medium break-all">{user?.email ?? "-"}</dd>
              </div>
            </dl>
          </section>

          <div className="border-t border-(--border)" />

          <nav aria-label="Opciones de la cuenta" className="p-2">
            <ul>
              {[
                isSimple ? SIMPLE_ACCESSIBILITY_OPTION : ACCESSIBILITY_OPTION,
                ...COMMON_OPTIONS,
                DELETE_ACCOUNT_OPTION,
              ].map(({ to, label, icon: Icon, danger }) => (
                <li key={to}>
                  <button
                    type="button"
                    onClick={() => navigate(to)}
                    className={`flex min-h-12 w-full items-center gap-3 rounded-lg px-4 py-3 text-left hover:bg-(--surface-hover) ${danger ? "text-red-600" : ""}`}
                  >
                    <Icon size={20} className="shrink-0" aria-hidden="true" />
                    <span className="flex-1">{label}</span>
                    <ChevronRight size={18} className="shrink-0" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="border-t border-(--border)" />

          <div className="p-4">
            <Button fullWidth onClick={() => void handleLogout()} disabled={loading}>
              {loading ? "Cerrando sesión..." : "Cerrar sesión"}
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
