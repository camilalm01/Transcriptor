import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import PasswordRules from "../../auth/components/PasswordRules";
import { isPasswordValid, validatePassword } from "../../auth/utils/authValidators";
import { useChangePassword } from "../hooks/useProfile";

/** Cambiar la contraseña estando con sesión (cierra las demás sesiones). */
export default function ChangePasswordPage() {
  const navigate = useNavigate();

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [done, setDone] = useState(false);

  const change = useChangePassword();

  const mismatch = repeat !== "" && repeat !== next;
  const canSubmit = current !== "" && isPasswordValid(next) && repeat === next;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();

    change.mutate({ current, next }, { onSuccess: () => setDone(true) });
  };

  return (
    <MainLayout>
      <Header title="Cambiar contraseña" showBackButton />

      <div className="p-5">
        {done ? (
          <div role="status" className="space-y-4">
            <p className="font-semibold">Contraseña cambiada.</p>

            <p className="text-(--text-secondary)">
              Cerramos la sesión en tus otros dispositivos.
            </p>

            <Button fullWidth onClick={() => navigate("/profile", { replace: true })}>
              Volver al perfil
            </Button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="pw-current" className="font-semibold">
                Contraseña actual
              </label>

              <Input
                id="pw-current"
                type="password"
                autoComplete="current-password"
                value={current}
                onChange={(e) => setCurrent(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="pw-new" className="font-semibold">
                Nueva contraseña
              </label>

              <Input
                id="pw-new"
                type="password"
                autoComplete="new-password"
                value={next}
                onChange={(e) => setNext(e.target.value)}
              />
            </div>

            <PasswordRules rules={validatePassword(next)} />

            <div className="space-y-2">
              <label htmlFor="pw-repeat" className="font-semibold">
                Repite la nueva contraseña
              </label>

              <Input
                id="pw-repeat"
                type="password"
                autoComplete="new-password"
                value={repeat}
                onChange={(e) => setRepeat(e.target.value)}
              />

              {mismatch && (
                <p role="alert" className="text-red-600">
                  Las contraseñas no coinciden.
                </p>
              )}
            </div>

            {change.error && (
              <p role="alert" className="text-red-600">
                {change.error.message}
              </p>
            )}

            <Button
              type="submit"
              fullWidth
              loading={change.isPending}
              disabled={!canSubmit}
            >
              Cambiar contraseña
            </Button>
          </form>
        )}
      </div>
    </MainLayout>
  );
}
