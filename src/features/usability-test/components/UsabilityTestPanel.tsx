import { useEffect, useMemo, useState } from "react";
import { ChevronDown, ChevronUp, ClipboardList } from "lucide-react";
import { useLocation } from "react-router-dom";

import Button from "../../../shared/components/ui/buttons/Button";
import Modal from "../../../shared/components/ui/modals/Modal";
import { useAccessibility } from "../../../contexts/accessibility/useAccessibility";
import { useAuth } from "../../../contexts/auth/useAuth";
import { TEST_FORM } from "../config";
import { buildSteps, modeFor, stepKey, susScore } from "../content";
import type { TestStep } from "../content";
import { downloadCsv, nextStep, record, trackScreen, updateTiming, useTestSession } from "../store";
import type { TestSession } from "../store";
import { ComparisonForm, ProfileForm, SusForm, TaskQuestions } from "./TestForms";

/** Ruta sin ids (uuid, códigos largos o números), para comparar recorridos entre personas. */
function normalizePath(pathname: string) {
  return pathname
    .split("/")
    .map((segment) =>
      /^\d+$/.test(segment) || /^[0-9a-f-]{16,}$/i.test(segment) || /^[a-z0-9]{20,}$/i.test(segment)
        ? ":id"
        : segment,
    )
    .join("/");
}

const formaDe = (mode: string) =>
  mode === "Estándar" ? "estándar (completa)" : "simplificada (más sencilla)";

/**
 * Panel de la prueba de usabilidad. Solo existe en la rama de la prueba y solo se muestra
 * cuando la moderadora la activó en /prueba. Mide cada tarea sin salir de la aplicación.
 */
export default function UsabilityTestPanel() {
  const session = useTestSession();
  const { pathname } = useLocation();

  const steps = useMemo(() => (session ? buildSteps(session.grupo) : []), [session]);
  const step = session ? steps[Math.min(session.step, steps.length - 1)] : null;
  const key = step ? stepKey(step) : "";
  const path = normalizePath(pathname);
  const taskInProgress = step?.type === "tarea";

  // Cada cambio de pantalla durante una tarea queda en su recorrido.
  useEffect(() => {
    if (taskInProgress) trackScreen(key, path);
  }, [taskInProgress, key, path]);

  if (!session || !step || pathname === "/prueba") return null;

  const totalTasks = steps.filter((s) => s.type === "tarea").length;
  const doneTasks = steps.slice(0, session.step).filter((s) => s.type === "tarea").length;

  // key: el estado visual (abierto, minimizado) empieza de cero en cada paso.
  return (
    <StepView
      key={key}
      session={session}
      step={step}
      stepId={key}
      path={path}
      progress={`${session.codigo} · tareas ${doneTasks} de ${totalTasks}`}
    />
  );
}

interface StepViewProps {
  session: TestSession;
  step: TestStep;
  stepId: string;
  path: string;
  progress: string;
}

function StepView({ session, step, stepId, path, progress }: StepViewProps) {
  const { settings } = useAccessibility();
  const { role } = useAuth();
  const isSimple = settings.navigationMode === "simple";

  const [expanded, setExpanded] = useState(true);
  const [minimized, setMinimized] = useState(false);

  // Sobre la barra inferior (más alta en modo simplificado) y la zona segura del celular.
  const position = {
    bottom: `calc(${isSimple ? 5.75 : 4.75}rem + env(safe-area-inset-bottom))`,
  };
  const dock = "fixed right-3 z-[45] w-[min(24rem,calc(100%-1.5rem))] text-app";

  const reopen = (label: string) => (
    <div className={dock} style={position}>
      <Button fullWidth size="sm" icon={ClipboardList} onClick={() => setMinimized(false)}>
        {label}
      </Button>
    </div>
  );

  // ── Tareas ──
  if (step.type === "tarea") {
    const { task } = step;
    const timing = session.timing[stepId] ?? {};
    const title =
      step.round === "cambio" ? `Tarea ${task.id}` : `Ronda ${step.round} · Tarea ${task.id} de 9`;

    const finish = (resultado: "Lo hice" | "No pude hacerla") =>
      updateTiming(stepId, {
        fin: new Date().toISOString(),
        resultado,
        final: {
          modoReal: settings.navigationMode === "simple" ? "Simplificado" : "Estándar",
          escala: settings.scale,
          rol: role,
          pantalla: path,
        },
      });

    if (timing.fin) {
      if (minimized) return reopen("Responder las preguntas de la tarea");

      return (
        <Modal isOpen title={`${title} · preguntas`} onClose={() => setMinimized(true)}>
          <TaskQuestions
            answer={timing.resultado === "Lo hice" ? task.answer : null}
            onDone={({ respuesta, errores, seq }) => {
              const recorrido = timing.recorrido ?? [];

              record({
                registro: "tarea",
                ronda: step.round,
                modo: step.mode,
                tarea: task.id,
                inicio: timing.inicio,
                fin: timing.fin,
                segundos: Math.round(
                  (new Date(timing.fin!).getTime() - new Date(timing.inicio!).getTime()) / 1000,
                ),
                resultado: timing.resultado,
                respuesta,
                errores,
                seq,
                extra: JSON.stringify({
                  ...timing.final,
                  pantallas: recorrido.length,
                  recorrido,
                }),
              });
              nextStep();
            }}
          />
        </Modal>
      );
    }

    if (timing.inicio) {
      return (
        <section
          aria-label="Tarea en curso"
          className={`${dock} rounded-2xl border-2 border-(--primary) bg-(--surface) p-2 shadow-xl`}
          style={position}
        >
          {expanded && <p className="px-2 pb-2 pt-1 text-sm">{task.text}</p>}

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-expanded={expanded}
              aria-label={expanded ? "Ocultar el texto de la tarea" : "Ver el texto de la tarea"}
              onClick={() => setExpanded((v) => !v)}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-(--surface-hover)"
            >
              {expanded ? (
                <ChevronDown size={20} aria-hidden="true" />
              ) : (
                <ChevronUp size={20} aria-hidden="true" />
              )}
            </button>

            <Button size="sm" className="flex-1" onClick={() => finish("Lo hice")}>
              Terminé
            </Button>

            <Button
              size="sm"
              variant="secondary"
              className="flex-1"
              onClick={() => finish("No pude hacerla")}
            >
              No pude
            </Button>
          </div>
        </section>
      );
    }

    if (!expanded) {
      return (
        <div className={dock} style={position}>
          <Button fullWidth size="sm" icon={ClipboardList} onClick={() => setExpanded(true)}>
            Ver la siguiente tarea
          </Button>
        </div>
      );
    }

    return (
      <section
        aria-label="Siguiente tarea"
        className={`${dock} rounded-3xl border-2 border-(--primary) bg-(--surface) p-4 shadow-xl`}
        style={position}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-semibold text-(--primary)">{title}</p>

          <button
            type="button"
            aria-label="Ocultar la tarea"
            onClick={() => setExpanded(false)}
            className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-(--surface-hover)"
          >
            <ChevronDown size={20} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-1 font-semibold">{task.text}</p>

        {task.sync && (
          <p className="mt-2 rounded-xl border-2 border-yellow-400 bg-yellow-50 p-2 text-sm text-yellow-900">
            Espera la indicación de la moderadora. Toca «Empezar» cuando anuncie que la clase en
            vivo empezó.
          </p>
        )}

        <Button
          fullWidth
          className="mt-3"
          onClick={() =>
            updateTiming(stepId, { inicio: new Date().toISOString(), recorrido: [path] })
          }
        >
          Empezar
        </Button>

        <p className="mt-2 text-xs text-(--text-secondary)">{progress}</p>
      </section>
    );
  }

  // ── Pasos con formulario o aviso: se muestran en un diálogo ──
  if (minimized) return reopen("Continuar la prueba");

  const close = () => setMinimized(true);

  switch (step.type) {
    case "datos":
      return (
        <Modal isOpen wide title="Prueba de usabilidad · tus datos" onClose={close}>
          <ProfileForm
            onDone={(data) => {
              record({ registro: "datos", extra: JSON.stringify(data) });
              nextStep();
            }}
          />
        </Modal>
      );

    case "intro-ronda":
      return (
        <Modal isOpen title={`Ronda ${step.round}`} onClose={close}>
          <div className="space-y-4">
            <p>
              En esta ronda la aplicación está en su forma{" "}
              {formaDe(modeFor(session.grupo, step.round))}. Harás 9 tareas.
            </p>
            <p className="text-(--text-secondary)">
              Cada tarea aparece en un recuadro abajo de la pantalla. Léela, toca «Empezar», hazla
              en la aplicación y toca «Terminé» o «No pude». No hay respuestas buenas ni malas:
              evaluamos la aplicación, no a ti.
            </p>
            <Button fullWidth onClick={nextStep}>
              Ir a la primera tarea
            </Button>
          </div>
        </Modal>
      );

    case "intro-cambio":
      return (
        <Modal isOpen title="Cambio de forma" onClose={close}>
          <div className="space-y-4">
            <p>Antes de la segunda ronda harás 2 tareas cortas para preparar la aplicación.</p>
            <Button fullWidth onClick={nextStep}>
              Continuar
            </Button>
          </div>
        </Modal>
      );

    case "sus":
      return (
        <Modal isOpen wide title={`Opinión sobre la ronda ${step.round}`} onClose={close}>
          <SusForm
            forma={formaDe(step.mode)}
            onDone={(items) => {
              record({
                registro: "sus",
                ronda: step.round,
                modo: step.mode,
                respuesta: susScore(items),
                extra: JSON.stringify(items),
              });
              nextStep();
            }}
          />
        </Modal>
      );

    case "comparacion": {
      const first = modeFor(session.grupo, 1);
      const second = modeFor(session.grupo, 2);
      const toMode = (v: string) =>
        v.startsWith("La primera") ? first : v === "La segunda" ? second : v;

      return (
        <Modal isOpen wide title="Para terminar" onClose={close}>
          <ComparisonForm
            onDone={(data) => {
              const mapped = {
                ...data,
                prefiere: toMode(data.prefiere),
                encontrar: toMode(data.encontrar),
                seguro: toMode(data.seguro),
              };
              record({
                registro: "comparacion",
                respuesta: mapped.prefiere,
                extra: JSON.stringify(mapped),
              });
              nextStep();
            }}
          />
        </Modal>
      );
    }

    case "fin":
      return (
        <Modal isOpen title="¡Gracias por participar!" onClose={close}>
          <div className="space-y-4">
            <p>Ya terminaste. Avísale a la moderadora.</p>
            <p role="status" className="text-sm text-(--text-secondary)">
              {!TEST_FORM.formAction
                ? "El envío automático no está configurado: descarga la copia y entrégala a la moderadora."
                : session.pending.length > 0
                  ? `Enviando… quedan ${session.pending.length} registros. No cierres la aplicación.`
                  : "Todos tus registros se enviaron."}
            </p>
            <Button fullWidth variant="secondary" onClick={downloadCsv}>
              Descargar una copia (CSV)
            </Button>
          </div>
        </Modal>
      );
  }
}
