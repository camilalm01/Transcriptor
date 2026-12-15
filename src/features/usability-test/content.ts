/** Contenido de la prueba: tareas por ronda, cuestionario SUS y secuencia de pasos. */

export type Group = "A" | "B";
export type PlannedMode = "Estándar" | "Simplificado";

export interface TestTask {
  id: string;
  text: string;
  /** Pregunta para dejar evidencia del éxito (null: no se pide respuesta). */
  answer: string | null;
  /** La tarea empieza cuando la moderadora lo anuncia (clase en vivo). */
  sync?: boolean;
}

export type TestStep =
  | { type: "datos" }
  | { type: "intro-ronda"; round: 1 | 2 }
  | { type: "intro-cambio" }
  | { type: "tarea"; round: 1 | 2 | "cambio"; mode: string; task: TestTask }
  | { type: "sus"; round: 1 | 2; mode: PlannedMode }
  | { type: "comparacion" }
  | { type: "fin" };

const ROUND_DATA = {
  1: {
    espacio: "Matemáticas",
    clase: "Clase de funciones",
    palabra: "parábola",
    audio: "audio_ronda1",
    miClase: "Mi clase 1",
    texto2: "El texto de la aplicación te parece pequeño. Déjalo en 150 %.",
  },
  2: {
    espacio: "Historia",
    clase: "Clase de la Independencia",
    palabra: "Bolívar",
    audio: "audio_ronda2",
    miClase: "Mi clase 2",
    texto2: "El texto quedó muy grande. Déjalo en 100 %.",
  },
} as const;

export function roundTasks(round: 1 | 2): TestTask[] {
  const d = ROUND_DATA[round];

  return [
    {
      id: "1",
      text: `Tu profesora te dio el código del espacio ${d.espacio} (está en el proyector). Pídele acceso.`,
      answer: null,
    },
    { id: "2", text: d.texto2, answer: "¿Qué porcentaje muestra «Escalado»?" },
    {
      id: "3",
      text: `La profesora está dando la clase de ${d.espacio} en vivo. Ábrela, agranda los subtítulos y escribe qué fecha dijo para la prueba.`,
      answer: "¿Qué fecha dijo para la prueba?",
      sync: true,
    },
    {
      id: "4",
      text: `Abre la “${d.clase}” del espacio ${d.espacio}. Según el resumen, ¿qué tarea dejó la profesora y para qué fecha?`,
      answer: "Tarea y fecha:",
    },
    {
      id: "5",
      text: `En la transcripción de esa clase, busca la palabra “${d.palabra}” y copia la frase donde aparece.`,
      answer: "Pega o escribe la frase:",
    },
    {
      id: "6",
      text: "Descarga el resumen y la transcripción de esa clase en un solo PDF.",
      answer: "¿Cómo se llama el archivo que se descargó?",
    },
    {
      id: "7",
      text: "Ahora vas a ser quien da la clase. Cambia tu papel en la aplicación.",
      answer: "¿Qué título aparece arriba en la pantalla a la que llegaste?",
    },
    {
      id: "8",
      text: `Tienes el audio de tu clase (${d.audio}). Súbelo para que se transcriba, en un espacio nuevo llamado “${d.miClase}”.`,
      answer: null,
    },
    {
      id: "9",
      text: `Tus estudiantes necesitan entrar a “${d.miClase}”. Copia el código del espacio y pégalo aquí.`,
      answer: "Pega el código:",
    },
  ];
}

function changeTasks(to: PlannedMode): TestTask[] {
  const forma = to === "Simplificado" ? "simplificada (más sencilla)" : "estándar (completa)";

  return [
    {
      id: "C1",
      text: `Ahora usarás la aplicación en su forma ${forma}. Cámbiala tú mismo.`,
      answer: null,
    },
    { id: "C2", text: "Vuelve a ser estudiante (espectador).", answer: null },
  ];
}

export const SUS_ITEMS = [
  "Creo que me gustaría usar este sistema con frecuencia.",
  "Encontré el sistema innecesariamente complejo.",
  "Pensé que el sistema era fácil de usar.",
  "Creo que necesitaría el apoyo de una persona con conocimientos técnicos para usar este sistema.",
  "Encontré que las distintas funciones del sistema estaban bien integradas.",
  "Pensé que había demasiada inconsistencia en el sistema.",
  "Imagino que la mayoría de las personas aprendería a usar este sistema muy rápido.",
  "Encontré el sistema muy complicado de usar.",
  "Me sentí muy seguro(a) usando el sistema.",
  "Necesité aprender muchas cosas antes de poder usar este sistema.",
] as const;

/** Puntaje SUS (0–100): impares x−1, pares 5−x, suma × 2,5. */
export const susScore = (items: number[]) =>
  2.5 * items.reduce((sum, x, i) => sum + (i % 2 === 0 ? x - 1 : 5 - x), 0);

export const groupFor = (code: string): Group => (Number(code.slice(1)) <= 10 ? "A" : "B");

export function modeFor(group: Group, round: 1 | 2): PlannedMode {
  const first: PlannedMode = group === "A" ? "Estándar" : "Simplificado";
  const second: PlannedMode = group === "A" ? "Simplificado" : "Estándar";

  return round === 1 ? first : second;
}

/** Secuencia completa: datos, ronda 1, SUS, cambio, ronda 2, SUS, comparación y fin. */
export function buildSteps(group: Group): TestStep[] {
  const steps: TestStep[] = [{ type: "datos" }];

  ([1, 2] as const).forEach((round) => {
    if (round === 2) {
      steps.push({ type: "intro-cambio" });
      changeTasks(modeFor(group, 2)).forEach((task) =>
        steps.push({
          type: "tarea",
          round: "cambio",
          mode: `${modeFor(group, 1)} → ${modeFor(group, 2)}`,
          task,
        }),
      );
    }

    steps.push({ type: "intro-ronda", round });
    roundTasks(round).forEach((task) =>
      steps.push({ type: "tarea", round, mode: modeFor(group, round), task }),
    );
    steps.push({ type: "sus", round, mode: modeFor(group, round) });
  });

  steps.push({ type: "comparacion" }, { type: "fin" });

  return steps;
}

export const stepKey = (step: TestStep) =>
  step.type === "tarea" ? `t-${step.round}-${step.task.id}` : step.type;
