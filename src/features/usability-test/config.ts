/**
 * Configuración del módulo de prueba de usabilidad (solo en la rama de la prueba).
 *
 * Los datos se envían a un formulario de Google que los guarda en una hoja de cálculo.
 * - formAction: dirección del formulario terminada en /formResponse.
 * - fields: el entry.NÚMERO de cada pregunta (se obtiene con "Obtener vínculo previamente completado").
 * Si formAction está vacío, los datos solo se guardan en el dispositivo y se descargan en CSV.
 */
export const TEST_FORM = {
  formAction:
    "https://docs.google.com/forms/d/e/1FAIpQLSfJBLfxt9oWaZnyKFc8Gj8PkuufpG2UHY9K6nqWUwjgzEFuAw/formResponse",
  fields: {
    codigo: "entry.1690920884",
    grupo: "entry.2042610429",
    dispositivo: "entry.551296665",
    ronda: "entry.1891457442",
    modo: "entry.1876906066",
    registro: "entry.669589202",
    tarea: "entry.1394739667",
    inicio: "entry.1821237928",
    fin: "entry.1831965151",
    segundos: "entry.901653275",
    resultado: "entry.1323203174",
    respuesta: "entry.98070593",
    errores: "entry.2138373967",
    seq: "entry.1987490412",
    extra: "entry.1870066346",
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
