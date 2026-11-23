import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Eye } from "lucide-react";

import AuthLayout from "../../../app/layouts/AuthLayout";
import Button from "../../../shared/components/ui/buttons/Button";
import SelectableCard from "../../../shared/components/ui/settings/SelectableCard";
import ThemeSelector from "../../../shared/components/ui/selection/ThemeSelector";
import { useAccessibility } from "../../../contexts/accessibility/useAccessibility";
import { useAuth } from "../../../contexts/auth/useAuth";
import { cn } from "../../../shared/utils/cn";
import { speak } from "../../../shared/utils/speak";

const STEPS = [
  {
    title: "¿Cómo quieres navegar?",
    help: "Puedes cambiarlo cuando quieras en Accesibilidad.",
  },
  {
    title: "Tamaño del texto",
    help: "Elige el tamaño que leas con más comodidad.",
  },
  {
    title: "Colores",
    help: "Un buen contraste ayuda a leer sin cansarte.",
  },
] as const;

const SIZES = [
  { label: "Normal", scale: 100 },
  { label: "Grande", scale: 125 },
  { label: "Muy grande", scale: 150 },
];

/**
 * Configuración inicial: se muestra una sola vez por dispositivo, antes de elegir
 * el rol. Cada cambio se aplica al instante para que la persona vea el resultado.
 */
export default function InitialSetupPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const {
    settings,
    setNavigationMode,
    setScale,
    setTheme,
    toggleVisionSupport,
    completeSetup,
  } = useAccessibility();

  const [step, setStep] = useState(0);
  // Si ya estaba configurado, es un repaso desde "Accesibilidad": se vuelve allí.
  const [wasConfigured] = useState(settings.configured);
  const heading = useRef<HTMLHeadingElement>(null);
  const last = step === STEPS.length - 1;

  // Al cambiar de paso el foco va al título: el lector de pantalla lo anuncia.
  useEffect(() => {
    heading.current?.focus();
  }, [step]);

  // Ya configurado: no se vuelve a pedir (salvo que llegue por el enlace de "Accesibilidad").
  if (wasConfigured && !isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  const finish = () => {
    completeSetup();
    speak("Configuración guardada");
    if (wasConfigured && isAuthenticated) navigate("/accessibility", { replace: true });
    else navigate(isAuthenticated ? "/roles" : "/", { replace: true });
  };

  return (
    <AuthLayout>
      <div className="space-y-6 rounded-3xl bg-(--surface) p-5">
        <div>
          <p role="status" className="text-sm font-semibold text-(--primary)">
            Paso {step + 1} de {STEPS.length}
          </p>

          <div aria-hidden="true" className="mt-2 flex gap-2">
            {STEPS.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1.5 flex-1 rounded-full",
                  i <= step ? "bg-(--primary)" : "bg-(--border)"
                )}
              />
            ))}
          </div>

          <h1
            ref={heading}
            tabIndex={-1}
            className="mt-4 text-3xl font-bold outline-none"
          >
            {STEPS[step].title}
          </h1>

          <p className="mt-1 text-(--text-secondary)">{STEPS[step].help}</p>
        </div>

        {step === 0 && (
          <div className="space-y-3">
            <SelectableCard
              title="Estándar"
              description="Interfaz completa, con todas las opciones a la vista."
              selected={settings.navigationMode === "standard"}
              onClick={() => setNavigationMode("standard")}
            />

            <SelectableCard
              title="Simplificado"
              description="Botones más grandes y menos opciones por pantalla."
              selected={settings.navigationMode === "simple"}
              onClick={() => setNavigationMode("simple")}
            />
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div role="group" aria-label="Tamaños de texto" className="grid grid-cols-3 gap-2">
              {SIZES.map((size) => (
                <Button
                  key={size.scale}
                  type="button"
                  size="sm"
                  variant={settings.scale === size.scale ? "primary" : "secondary"}
                  aria-pressed={settings.scale === size.scale}
                  onClick={() => setScale(size.scale)}
                >
                  {size.label}
                </Button>
              ))}
            </div>

            <label className="block">
              <span className="font-semibold">Ajuste fino: {settings.scale}%</span>

              <input
                type="range"
                min={80}
                max={200}
                step={5}
                value={settings.scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="mt-3 h-8 w-full"
              />
            </label>

            <p className="rounded-2xl border border-(--border) p-4">
              Así se verá el texto de la aplicación. Si lo lees bien, sigue.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <ThemeSelector value={settings.theme} onChange={setTheme} />

            <SelectableCard
              icon={Eye}
              title="Apoyo para baja visión"
              description="Texto más grande y alto contraste, todo junto."
              selected={settings.visionSupport}
              onClick={toggleVisionSupport}
            />
          </div>
        )}

        <div className="flex flex-wrap gap-3">
          {step > 0 && (
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={() => setStep((s) => s - 1)}
            >
              Atrás
            </Button>
          )}

          <Button
            type="button"
            className="flex-1"
            onClick={last ? finish : () => setStep((s) => s + 1)}
          >
            {last ? "Listo" : "Siguiente"}
          </Button>
        </div>

        <button
          type="button"
          onClick={finish}
          className="block min-h-11 w-full text-center text-(--text-secondary) underline"
        >
          Omitir por ahora
        </button>
      </div>
    </AuthLayout>
  );
}
