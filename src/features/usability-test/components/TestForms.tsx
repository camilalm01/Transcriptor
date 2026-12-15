import { useId, useState } from "react";

import Button from "../../../shared/components/ui/buttons/Button";
import Input from "../../../shared/components/ui/forms/Input";
import Textarea from "../../../shared/components/ui/forms/Textarea";
import ChoiceGroup from "../../../shared/components/ui/selection/ChoiceGroup";
import { SUS_ITEMS } from "../content";

const opts = (values: readonly string[]) => values.map((value) => ({ value, label: value }));

const scaleOpts = (n: number) =>
  Array.from({ length: n }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }));

function Question({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="font-semibold">{label}</p>
      {children}
    </div>
  );
}

function ScaleEnds({ low, high }: { low: string; high: string }) {
  return (
    <div className="flex justify-between text-sm text-(--text-secondary)">
      <span>{low}</span>
      <span>{high}</span>
    </div>
  );
}

function FormError({ message }: { message: string | null }) {
  return message ? (
    <p role="alert" className="font-semibold text-red-600">
      {message}
    </p>
  ) : null;
}

/** Datos del participante, al inicio. */
export function ProfileForm({ onDone }: { onDone: (data: Record<string, string>) => void }) {
  const ageId = useId();
  const [edad, setEdad] = useState("");
  const [frecuencia, setFrecuencia] = useState("");
  const [experiencia, setExperiencia] = useState("");
  const [transcriptores, setTranscriptores] = useState("");
  const [condicion, setCondicion] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <label htmlFor={ageId} className="font-semibold">
          Edad
        </label>
        <Input
          id={ageId}
          inputMode="numeric"
          value={edad}
          onChange={(e) => setEdad(e.target.value)}
        />
      </div>

      <Question label="¿Con qué frecuencia usas aplicaciones web o móviles?">
        <ChoiceGroup
          label="Frecuencia de uso"
          value={frecuencia}
          options={opts(["Todos los días", "Algunas veces por semana", "Rara vez"])}
          onChange={setFrecuencia}
        />
      </Question>

      <Question label="Tu experiencia con la tecnología es:">
        <ChoiceGroup
          label="Experiencia"
          value={experiencia}
          options={opts(["Básica", "Intermedia", "Avanzada"])}
          onChange={setExperiencia}
        />
      </Question>

      <Question label="¿Has usado subtítulos automáticos o transcriptores?">
        <ChoiceGroup
          label="Uso de transcriptores"
          value={transcriptores}
          options={opts(["Sí", "No"])}
          onChange={setTranscriptores}
        />
      </Question>

      <Question label="(Opcional) ¿Tienes alguna condición que influya en cómo usas la tecnología?">
        <ChoiceGroup
          label="Condición"
          value={condicion}
          options={opts(["No", "Prefiero no responder", "Auditiva", "Visual", "Motriz", "Otra"])}
          onChange={setCondicion}
        />
      </Question>

      <FormError message={error} />

      <Button
        fullWidth
        onClick={() => {
          if (!edad.trim() || !frecuencia || !experiencia || !transcriptores) {
            setError("Responde las preguntas (la última es opcional).");
            return;
          }
          onDone({ edad: edad.trim(), frecuencia, experiencia, transcriptores, condicion });
        }}
      >
        Continuar
      </Button>
    </div>
  );
}

export interface TaskAnswers {
  respuesta: string;
  errores: string;
  seq: string;
}

/** Después de cada tarea: evidencia, errores autorreportados y SEQ. */
export function TaskQuestions({
  answer,
  onDone,
}: {
  /** Pregunta de evidencia; null si la tarea no la pide o la persona no pudo hacerla. */
  answer: string | null;
  onDone: (answers: TaskAnswers) => void;
}) {
  const answerId = useId();
  const [respuesta, setRespuesta] = useState("");
  const [errores, setErrores] = useState("");
  const [seq, setSeq] = useState("");
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      {answer && (
        <div className="space-y-2">
          <label htmlFor={answerId} className="font-semibold">
            {answer}
          </label>
          <Textarea
            id={answerId}
            rows={2}
            value={respuesta}
            onChange={(e) => setRespuesta(e.target.value)}
          />
        </div>
      )}

      <Question label="¿Tuviste que retroceder o te equivocaste de pantalla?">
        <ChoiceGroup
          label="Errores"
          value={errores}
          options={opts(["No", "Una vez", "Varias veces"])}
          onChange={setErrores}
        />
      </Question>

      <Question label="En general, ¿qué tan fácil o difícil fue esta tarea?">
        <ChoiceGroup
          label="Facilidad de la tarea"
          value={seq}
          options={scaleOpts(7)}
          onChange={setSeq}
        />
        <ScaleEnds low="1 = Muy difícil" high="7 = Muy fácil" />
      </Question>

      <FormError message={error} />

      <Button
        fullWidth
        onClick={() => {
          if (!errores || !seq || (answer && !respuesta.trim())) {
            setError("Responde todas las preguntas.");
            return;
          }
          onDone({ respuesta: respuesta.trim(), errores, seq });
        }}
      >
        Siguiente
      </Button>
    </div>
  );
}

/** Cuestionario SUS al final de cada ronda. */
export function SusForm({ forma, onDone }: { forma: string; onDone: (items: number[]) => void }) {
  const [items, setItems] = useState<string[]>(() => SUS_ITEMS.map(() => ""));
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-5">
      <p>
        Piensa en la forma {forma} que acabas de usar. Marca de 1 (totalmente en desacuerdo) a 5
        (totalmente de acuerdo). Si no estás seguro, marca 3.
      </p>

      {SUS_ITEMS.map((item, i) => (
        <Question key={item} label={`${i + 1}. ${item}`}>
          <ChoiceGroup
            label={`Afirmación ${i + 1}`}
            value={items[i]}
            options={scaleOpts(5)}
            onChange={(value) => setItems((prev) => prev.map((v, j) => (j === i ? value : v)))}
          />
        </Question>
      ))}

      <ScaleEnds low="1 = Totalmente en desacuerdo" high="5 = Totalmente de acuerdo" />

      <FormError message={error} />

      <Button
        fullWidth
        onClick={() => {
          if (items.some((v) => !v)) {
            setError("Responde las 10 afirmaciones.");
            return;
          }
          onDone(items.map(Number));
        }}
      >
        Continuar
      </Button>
    </div>
  );
}

/** Comparación final entre las dos formas de la aplicación. */
export function ComparisonForm({ onDone }: { onDone: (data: Record<string, string>) => void }) {
  const whyId = useId();
  const hardId = useId();
  const changeId = useId();

  const [prefiere, setPrefiere] = useState("");
  const [porque, setPorque] = useState("");
  const [encontrar, setEncontrar] = useState("");
  const [seguro, setSeguro] = useState("");
  const [vivo, setVivo] = useState("");
  const [dificil, setDificil] = useState("");
  const [cambiarias, setCambiarias] = useState("");
  const [recomienda, setRecomienda] = useState("");
  const [error, setError] = useState<string | null>(null);

  const which = opts(["La primera", "La segunda", "Igual"]);

  return (
    <div className="space-y-5">
      <Question label="¿Qué forma de la aplicación prefieres?">
        <ChoiceGroup
          label="Forma preferida"
          value={prefiere}
          options={opts(["La primera", "La segunda", "Me da igual"])}
          onChange={setPrefiere}
        />
      </Question>

      <div className="space-y-2">
        <label htmlFor={whyId} className="font-semibold">
          ¿Por qué?
        </label>
        <Textarea id={whyId} rows={2} value={porque} onChange={(e) => setPorque(e.target.value)} />
      </div>

      <Question label="¿En cuál fue más fácil encontrar las opciones?">
        <ChoiceGroup
          label="Encontrar opciones"
          value={encontrar}
          options={which}
          onChange={setEncontrar}
        />
      </Question>

      <Question label="¿En cuál te sentiste más seguro?">
        <ChoiceGroup label="Seguridad" value={seguro} options={which} onChange={setSeguro} />
      </Question>

      <Question label="Durante la clase en vivo, ¿pudiste leer los subtítulos a tiempo?">
        <ChoiceGroup
          label="Subtítulos en vivo"
          value={vivo}
          options={opts(["Sí, sin problema", "Con dificultad", "No"])}
          onChange={setVivo}
        />
      </Question>

      <div className="space-y-2">
        <label htmlFor={hardId} className="font-semibold">
          ¿Qué fue lo más difícil o confuso?
        </label>
        <Textarea
          id={hardId}
          rows={2}
          value={dificil}
          onChange={(e) => setDificil(e.target.value)}
        />
      </div>

      <div className="space-y-2">
        <label htmlFor={changeId} className="font-semibold">
          ¿Qué cambiarías o agregarías?
        </label>
        <Textarea
          id={changeId}
          rows={2}
          value={cambiarias}
          onChange={(e) => setCambiarias(e.target.value)}
        />
      </div>

      <Question label="¿Recomendarías esta aplicación a una persona sorda o con hipoacusia?">
        <ChoiceGroup
          label="Recomendación"
          value={recomienda}
          options={opts(["Sí", "No", "No sé"])}
          onChange={setRecomienda}
        />
      </Question>

      <FormError message={error} />

      <Button
        fullWidth
        onClick={() => {
          if (!prefiere || !encontrar || !seguro || !vivo || !recomienda) {
            setError("Responde las preguntas de opción.");
            return;
          }
          onDone({ prefiere, porque, encontrar, seguro, vivo, dificil, cambiarias, recomienda });
        }}
      >
        Enviar
      </Button>
    </div>
  );
}
