/**
 * Configuración del módulo de prueba de usabilidad (solo en la rama de la prueba).
 *
 * Los datos se envían a un formulario de Google que los guarda en una hoja de cálculo.
 * - formAction: dirección del formulario terminada en /formResponse.
 * - fields: el entry.NÚMERO de cada pregunta (se obtiene con "Obtener vínculo previamente completado").
 * Si formAction está vacío, los datos solo se guardan en el dispositivo y se descargan en CSV.
 */
export const TEST_FORM = {
  formAction: "",
  fields: {
    codigo: "entry.0000000001",
    grupo: "entry.0000000002",
    dispositivo: "entry.0000000003",
    ronda: "entry.0000000004",
    modo: "entry.0000000005",
    registro: "entry.0000000006",
    tarea: "entry.0000000007",
    inicio: "entry.0000000008",
    fin: "entry.0000000009",
    segundos: "entry.0000000010",
    resultado: "entry.0000000011",
    respuesta: "entry.0000000012",
    errores: "entry.0000000013",
    seq: "entry.0000000014",
    extra: "entry.0000000015",
  },
} as const;

export type TestField = keyof typeof TEST_FORM.fields;

/** Códigos de los participantes: P01 a P10 forman el grupo A y P11 a P20 el grupo B. */
export const PARTICIPANT_CODES = Array.from(
  { length: 20 },
  (_, i) => `P${String(i + 1).padStart(2, "0")}`,
);

export const DEVICES = ["Computadora del laboratorio", "Celular Android", "iPhone"] as const;

/** Clave en localStorage: la prueba sobrevive a recargas de la página. */
export const TEST_STORAGE_KEY = "usability-test-v1";
