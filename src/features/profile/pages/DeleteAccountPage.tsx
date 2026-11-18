import { useState } from "react";
import type { FormEvent } from "react";
import { Trash2 } from "lucide-react";
import { useNavigate } from "react-router-dom";

import MainLayout from "../../../app/layouts/MainLayout";
import Header from "../../../shared/components/ui/navigation/Header";
import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import { useDeleteAccount } from "../hooks/useProfile";

/** Eliminar la cuenta (irreversible): pide la contraseña y escribir ELIMINAR. */
export default function DeleteAccountPage() {
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirmText, setConfirmText] = useState("");

  const remove = useDeleteAccount();

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();

    remove.mutate(password, {
      onSuccess: () => navigate("/", { replace: true }),
    });
  };

  return (
    <MainLayout>
      <Header title="Eliminar cuenta" showBackButton />

      <form onSubmit={onSubmit} className="space-y-4 p-5">
        <p
          role="alert"
          className="rounded-2xl border border-red-300 bg-red-50 p-4 text-red-800"
        >
          Se borrarán para siempre tu cuenta, tus reuniones (y sus miembros), tus
          grabaciones, transcripciones y resúmenes. No se puede deshacer.
        </p>

        <div className="space-y-2">
          <label htmlFor="del-password" className="font-semibold">
            Tu contraseña
          </label>

          <Input
            id="del-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="del-confirm" className="font-semibold">
            Escribe "ELIMINAR" para confirmar
          </label>

          <Input
            id="del-confirm"
            autoComplete="off"
            value={confirmText}
            onChange={(e) => setConfirmText(e.target.value)}
          />
        </div>

        {remove.error && (
          <p role="alert" className="text-red-600">
            {remove.error.message}
          </p>
        )}

        <Button
          type="submit"
          fullWidth
          variant="danger"
          icon={Trash2}
          loading={remove.isPending}
          disabled={!password || confirmText.trim().toUpperCase() !== "ELIMINAR"}
        >
          Eliminar mi cuenta para siempre
        </Button>
      </form>
    </MainLayout>
  );
}
