import { useState } from "react";
import type { FormEvent } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Copy, Download, KeyRound, ShieldCheck, TriangleAlert } from "lucide-react";

import AuthLayout from "../../../app/layouts/AuthLayout";
import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import { ApiError } from "../../../api/client";
import type { MfaEnableResponse } from "../../../api/types";
import { useAuth } from "../../../contexts/auth/useAuth";
import { authService } from "../services/authService";
import CodeInput from "./CodeInput";

interface MfaStepProps {
  mfaToken: string;
  /** true = primera vez: hay que escanear el QR y recibir códigos de respaldo. */
  setup: boolean;
  onRestart: () => void;
}

/** El token del 2.º paso venció (5 min) o no es válido: hay que volver a poner la contraseña. */
const expired = (e: unknown) =>
  e instanceof ApiError &&
  (e.code === "INVALID_MFA_TOKEN" || e.code === "MFA_SETUP_NOT_STARTED");

const messageOf = (e: unknown) =>
  e instanceof Error ? e.message : "Ocurrió un error. Inténtalo de nuevo.";

export default function MfaStep({ mfaToken, setup, onRestart }: MfaStepProps) {
  return setup ? (
    <SetupFlow mfaToken={mfaToken} onRestart={onRestart} />
  ) : (
    <VerifyStep mfaToken={mfaToken} onRestart={onRestart} />
  );
}

function StepError({
  error,
  onRestart,
}: {
  error: unknown;
  onRestart: () => void;
}) {
  if (!error) return null;

  return (
    <div
      role="alert"
      className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
    >
      {messageOf(error)}

      {expired(error) && (
        <button
          type="button"
          onClick={onRestart}
          className="mt-1 block font-semibold underline"
        >
          Volver a empezar
        </button>
      )}
    </div>
  );
}

function Heading({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="mb-6 text-center">
      <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-(--primary) text-(--text-on-primary)">
        {icon}
      </span>
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-2 text-(--text-secondary)">{subtitle}</p>
    </div>
  );
}

/* ───────────────────── Entrar con el código ───────────────────── */

function VerifyStep({
  mfaToken,
  onRestart,
}: {
  mfaToken: string;
  onRestart: () => void;
}) {
  const { login } = useAuth();
  const [backup, setBackup] = useState(false);
  const [code, setCode] = useState("");

  const verify = useMutation({
    mutationFn: (c: string) => authService.loginMfa(mfaToken, c),
    onSuccess: (user) => login(user),
    onError: () => setCode(""),
  });

  const clean = code.replace(/[\s-]/g, "");
  const ready = backup ? /^[A-Z0-9]{10}$/i.test(clean) : code.length === 6;

  const submit = (c = code) =>
    verify.mutate(backup ? c.replace(/[\s-]/g, "").toUpperCase() : c);

  return (
    <AuthLayout>
      <div className="w-full px-6 py-6">
        <Heading
          icon={<ShieldCheck />}
          title="Verificación en dos pasos"
          subtitle={
            backup
              ? "Escribe uno de tus códigos de respaldo. Cada código sirve una sola vez."
              : "Escribe el código de 6 dígitos de tu app de autenticación."
          }
        />

        <StepError error={verify.error} onRestart={onRestart} />

        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            if (ready) submit();
          }}
        >
          {backup ? (
            <Input
              aria-label="Código de respaldo"
              autoComplete="one-time-code"
              autoCapitalize="characters"
              spellCheck={false}
              maxLength={12}
              placeholder="7F3K-92QD…"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoFocus
            />
          ) : (
            <CodeInput
              value={code}
              onChange={setCode}
              onComplete={submit}
              disabled={verify.isPending}
              invalid={verify.isError}
            />
          )}

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={verify.isPending}
            disabled={!ready}
          >
            Verificar
          </Button>

          <button
            type="button"
            className="font-semibold text-blue-600"
            onClick={() => {
              setBackup((b) => !b);
              setCode("");
              verify.reset();
            }}
          >
            {backup ? "Usar el código de la app" : "Usar un código de respaldo"}
          </button>
        </form>

        <button
          type="button"
          onClick={onRestart}
          className="mt-6 block w-full text-center text-(--text-secondary) underline"
        >
          Usar otra cuenta
        </button>
      </div>
    </AuthLayout>
  );
}

/* ───────────────────── Primera vez: configurar ───────────────────── */

function SetupFlow({
  mfaToken,
  onRestart,
}: {
  mfaToken: string;
  onRestart: () => void;
}) {
  const { login } = useAuth();
  const [code, setCode] = useState("");
  const [enabled, setEnabled] = useState<MfaEnableResponse | null>(null);

  // Pedir el QR es idempotente mientras el 2FA no esté activo; no se reintenta solo (límite 5/min).
  const qr = useQuery({
    queryKey: ["mfa-setup", mfaToken],
    queryFn: () => authService.mfaSetup(mfaToken),
    retry: false,
    staleTime: Infinity,
    gcTime: 0,
  });

  const enable = useMutation({
    mutationFn: (c: string) => authService.mfaEnable(mfaToken, c),
    onSuccess: setEnabled,
    onError: () => setCode(""),
  });

  // La sesión se abre cuando dice "Ya los guardé": si se abriera antes,
  // el login redirigiría y nunca vería los códigos.
  if (enabled) {
    return (
      <BackupCodes
        codes={enabled.backupCodes}
        onContinue={() => login(authService.completeMfaSetup(enabled))}
      />
    );
  }

  return (
    <AuthLayout>
      <div className="w-full px-6 py-6">
        <Heading
          icon={<KeyRound />}
          title="Configura la verificación"
          subtitle="Primera vez: escanea el código con Google Authenticator (u otra app de autenticación) y escribe el código que te muestre."
        />

        <StepError error={qr.error ?? enable.error} onRestart={onRestart} />

        <div className="mb-4 flex min-h-44 items-center justify-center">
          {qr.data ? (
            <img
              src={qr.data.qrDataUrl}
              alt="Código QR para la app de autenticación"
              width={168}
              height={168}
              className="rounded-xl bg-white p-2"
            />
          ) : (
            !qr.error && (
              <span role="status" className="text-(--text-secondary)">
                Generando el código QR…
              </span>
            )
          )}
        </div>

        {qr.data && <ManualKey uri={qr.data.otpauthUri} />}

        <form
          noValidate
          className="flex flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault();
            if (code.length === 6) enable.mutate(code);
          }}
        >
          <CodeInput
            value={code}
            onChange={setCode}
            onComplete={(c) => enable.mutate(c)}
            disabled={!qr.data || enable.isPending}
            invalid={enable.isError}
          />

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={enable.isPending}
            disabled={code.length !== 6 || !qr.data}
          >
            Activar
          </Button>
        </form>

        <button
          type="button"
          onClick={onRestart}
          className="mt-6 block w-full text-center text-(--text-secondary) underline"
        >
          Cancelar
        </button>
      </div>
    </AuthLayout>
  );
}

/** Para quien no puede escanear: la clave escrita (sale del otpauth://…?secret=…). */
function ManualKey({ uri }: { uri: string }) {
  let secret = "";
  try {
    secret = new URL(uri).searchParams.get("secret") ?? "";
  } catch {
    // URI inesperada: no se muestra la clave manual
  }

  if (!secret) return null;

  return (
    <details className="mb-6 text-sm">
      <summary className="cursor-pointer text-(--text-secondary)">
        ¿No puedes escanearlo? Escribe la clave
      </summary>
      <code className="mt-2 block break-all rounded-lg bg-(--surface) p-3 text-center tracking-widest">
        {secret.match(/.{1,4}/g)?.join(" ")}
      </code>
    </details>
  );
}

function BackupCodes({
  codes,
  onContinue,
}: {
  codes: string[];
  onContinue: () => void;
}) {
  const [copied, setCopied] = useState<"ok" | "error" | null>(null);
  const text = codes.join("\n");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied("ok");
    } catch {
      setCopied("error");
    }
  };

  const download = () => {
    const url = URL.createObjectURL(
      new Blob(
        [`Transcriptor — códigos de respaldo\nCada código sirve una sola vez.\n\n${text}\n`],
        { type: "text/plain" }
      )
    );
    const a = Object.assign(document.createElement("a"), {
      href: url,
      download: "transcriptor-codigos-de-respaldo.txt",
    });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <AuthLayout>
      <div className="w-full px-6 py-6">
        <Heading
          icon={<ShieldCheck />}
          title="Guarda tus códigos de respaldo"
          subtitle="La verificación en dos pasos ya está activa. Si pierdes el teléfono, entra con uno de estos códigos."
        />

        <div className="mb-4 rounded-2xl border border-(--border) bg-(--surface) p-4">
          <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-orange-600">
            <TriangleAlert size={16} aria-hidden="true" />
            Se muestran una sola vez. Guárdalos en un lugar seguro.
          </p>

          <ul
            aria-label="Códigos de respaldo"
            className="grid grid-cols-2 gap-2 text-center"
          >
            {codes.map((c) => (
              <li key={c}>
                <code className="font-semibold tracking-wider">{c}</code>
              </li>
            ))}
          </ul>
        </div>

        <div className="mb-2 grid grid-cols-2 gap-3">
          <Button variant="secondary" icon={Copy} onClick={copy}>
            Copiar
          </Button>
          <Button variant="secondary" icon={Download} onClick={download}>
            Descargar
          </Button>
        </div>

        <p role="status" className="mb-4 min-h-5 text-center text-sm">
          {copied === "ok" && "Códigos copiados"}
          {copied === "error" && "No se pudo copiar: selecciónalos y cópialos a mano."}
        </p>

        <Button fullWidth size="lg" onClick={onContinue}>
          Ya los guardé, continuar
        </Button>
      </div>
    </AuthLayout>
  );
}
