import { useState } from "react";
import { useNavigate } from "react-router-dom";

import AuthLayout from "../../../app/layouts/AuthLayout";
import Button from "../../../shared/components/ui/buttons/Button";
import Select from "../../../shared/components/ui/forms/Select";
import { DEVICES, PARTICIPANT_CODES } from "../config";
import { groupFor, modeFor } from "../content";
import { endSession, startSession, useTestSession } from "../store";

/**
 * /prueba: la moderadora activa la prueba en el dispositivo eligiendo el código del
 * participante. Desde ahí el panel de la prueba aparece sobre toda la aplicación.
 */
export default function UsabilityTestPage() {
  const navigate = useNavigate();
  const session = useTestSession();

  const [codigo, setCodigo] = useState("");
  const [dispositivo, setDispositivo] = useState("");
  const [error, setError] = useState<string | null>(null);

  const start = () => {
    if (!codigo || !dispositivo) {
      setError("Elige el código y el dispositivo.");
      return;
    }

    startSession(codigo, groupFor(codigo), dispositivo);
    navigate("/spaces");
  };

  return (
    <AuthLayout>
      <div className="space-y-4 rounded-3xl bg-(--surface) p-5">
        <h1 className="text-3xl font-bold">Prueba de usabilidad</h1>

        {session ? (
          <>
            <p>
              Prueba activa en este dispositivo: <strong>{session.codigo}</strong> (grupo{" "}
              {session.grupo}, {session.dispositivo}).
            </p>

            <p className="text-sm text-(--text-secondary)">
              Registros guardados: {session.rows.length} · pendientes de envío:{" "}
              {session.pending.length}
            </p>

            <Button fullWidth onClick={() => navigate("/spaces")}>
              Volver a la aplicación
            </Button>

            <Button
              fullWidth
              variant="danger"
              onClick={() => {
                if (
                  window.confirm(
                    "¿Terminar la prueba en este dispositivo y borrar sus datos locales?",
                  )
                ) {
                  endSession();
                }
              }}
            >
              Terminar la prueba en este dispositivo
            </Button>
          </>
        ) : (
          <>
            <p className="text-(--text-secondary)">
              Antes de activar la prueba, inicia sesión con la cuenta de prueba y deja la aplicación
              en el modo de la ronda 1 y en el rol de espectador.
            </p>

            <div>
              <label htmlFor="test-code" className="font-semibold">
                Código del participante
              </label>

              <Select
                id="test-code"
                className="mt-2"
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
              >
                <option value="">Elegir código</option>
                {PARTICIPANT_CODES.map((code) => (
                  <option key={code} value={code}>
                    {code} · grupo {groupFor(code)} · empieza en{" "}
                    {modeFor(groupFor(code), 1).toLowerCase()}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label htmlFor="test-device" className="font-semibold">
                Dispositivo
              </label>

              <Select
                id="test-device"
                className="mt-2"
                value={dispositivo}
                onChange={(e) => setDispositivo(e.target.value)}
              >
                <option value="">Elegir dispositivo</option>
                {DEVICES.map((device) => (
                  <option key={device} value={device}>
                    {device}
                  </option>
                ))}
              </Select>
            </div>

            {error && (
              <p role="alert" className="text-red-600">
                {error}
              </p>
            )}

            <Button fullWidth size="lg" onClick={start}>
              Activar la prueba
            </Button>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
