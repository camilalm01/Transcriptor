import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";

import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../../contexts/auth/useAuth";

export default function ProfilePage() {
  const navigate = useNavigate();

  const { user, logout } = useAuth();
  const [loading, setLoading] = useState(false);
  const handleLogout = async () => {
    try {
      setLoading(true);

      await logout();

      navigate("/", {
        replace: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <MainLayout>
      <Header
        title="Mi perfil"
        showBackButton
      />

    <div className="p-4 space-y-4">
      <div className="rounded-xl border border-neutral-200 bg-white shadow-sm">
        {/* Información */}
        <div className="p-6">
          <div>
            <h2 className="text-lg font-semibold">
              Información personal
            </h2>

            <p className="mt-4 text-sm text-neutral-500">
              Nombre
            </p>

            <p className="font-medium">
              {user?.name ?? "-"}
            </p>

            <p className="mt-4 text-sm text-neutral-500">
              Correo electrónico
            </p>

            <p className="font-medium">
              {user?.email ?? "-"}
            </p>
          </div>
        </div>

        <div className="border-t" />

        {/* Opciones */}
        <div className="p-2">
          <button
            onClick={() => navigate("/cambiar-contrasena")}
            className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-left hover:bg-neutral-100"
          >
            <span>Cambiar contraseña</span>
            <span>›</span>
          </button>

          <button
            onClick={() => navigate("/accessibility/settings")}
            className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-left hover:bg-neutral-100"
          >
            <span>Ajustes de Accesibilidad</span>
            <span>›</span>
          </button>

          <button
            onClick={() => navigate("/profile/delete-account")}
            className="flex w-full items-center justify-between rounded-lg px-4 py-3 text-left text-red-600 hover:bg-red-50"
          >
            <span>Eliminar cuenta</span>
            <span>›</span>
          </button>
        </div>

        <div className="border-t" />

        {/* Logout */}
        <div className="p-4">
          <button
            onClick={handleLogout}
            disabled={loading}
            className="w-full rounded-lg bg-(--primary) px-4 py-3 text-white hover:bg-(--primary-hover) disabled:opacity-50"
          >
            {loading
              ? "Cerrando sesión..."
              : "Cerrar sesión"}
          </button>
        </div>
      </div>
    </div>
  </MainLayout>

  );
}