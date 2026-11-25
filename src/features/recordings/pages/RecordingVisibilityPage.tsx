import { useState } from "react";
import { useParams } from "react-router-dom";

import PageLoader from "../../../shared/components/ui/feedback/PageLoader";
import SearchInput from "../../../shared/components/ui/forms/SearchInput";
import { normalizeText } from "../../../shared/utils/normalizeText";
import { useMembers } from "../../spaces/hooks/useSpaceActions";
import RecordingPageShell from "../components/RecordingPageShell";
import { useRecordingActions } from "../hooks/useRecordingActions";
import { useRecordingDetails } from "../hooks/useRecordingDetails";
import Checkbox from "../../../shared/components/ui/forms/Checkbox";

/** Solo el dueño: elegir a qué miembros de la reunión se les oculta la grabación. */
export default function RecordingVisibilityPage() {
  const { recordingId } = useParams();
  const [query, setQuery] = useState("");

  const { data: recording, isLoading, error } = useRecordingDetails(recordingId);
  const spaceId = recording?.space?.id ?? recording?.spaceId ?? "";

  const { data: members = [], isLoading: loadingMembers } = useMembers(spaceId, "APPROVED");
  const { setHiddenFrom } = useRecordingActions();

  if (isLoading) return <PageLoader label="Cargando grabación..." />;

  if (error || !recording) {
    return (
      <div className="p-5" role="alert">
        {error?.message ?? "No se encontró la grabación."}
      </div>
    );
  }

  if (recording.myRole !== "OWNER" || !spaceId) {
    return (
      <RecordingPageShell title="Visibilidad">
        <p role="alert">Solo el dueño de una grabación en una reunión puede cambiar quién la ve.</p>
      </RecordingPageShell>
    );
  }

  const hidden = new Set(recording.hiddenFrom ?? []);
  const nq = normalizeText(query.trim());
  const visible = members.filter((member) => !nq || normalizeText(member.name).includes(nq));

  const toggleHidden = (userId: string) => {
    const next = new Set(hidden);

    if (next.has(userId)) next.delete(userId);
    else next.add(userId);

    setHiddenFrom.mutate({ id: recording.id, userIds: [...next] });
  };

  return (
    <RecordingPageShell title="¿Quién la ve?">
      <p className="text-(--text-secondary)">
        Marca a quien <strong>no</strong> debe ver «{recording.title}». Los demás miembros la siguen
        viendo.
      </p>

      {recording.adminDisabled && (
        <p role="alert" className="text-red-600">
          El administrador ocultó esta grabación a los miembros.
        </p>
      )}

      {recording.visibility === "PRIVATE" && (
        <p role="status" className="rounded-2xl border border-(--border) bg-(--surface) p-4">
          Esta grabación está en «Por publicar»: por ahora nadie más la ve. Publícala con el ojo del
          encabezado de los detalles.
        </p>
      )}

      <SearchInput
        placeholder="Buscar miembro"
        aria-label="Buscar miembro"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {hidden.size > 0 && (
        <p role="status" className="text-sm text-(--text-secondary)">
          Oculta para {hidden.size} {hidden.size === 1 ? "persona" : "personas"}.
        </p>
      )}

      {loadingMembers && <p role="status">Cargando miembros...</p>}

      {!loadingMembers && members.length === 0 && (
        <p className="text-(--text-secondary)">Esta reunión aún no tiene miembros.</p>
      )}

      {!loadingMembers && members.length > 0 && visible.length === 0 && (
        <p className="text-(--text-secondary)">No hay miembros con «{query}».</p>
      )}

      <ul className="space-y-2">
        {visible.map((member) => (
          <li key={member.userId}>
            <Checkbox
              centered
              className="rounded-xl border border-(--border) bg-(--surface) p-3"
              checked={hidden.has(member.userId)}
              disabled={setHiddenFrom.isPending}
              onChange={() => toggleHidden(member.userId)}
              aria-label={`Ocultar a ${member.name}`}
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate font-medium">{member.name}</span>

                <span className="block text-sm text-(--text-secondary)">
                  {hidden.has(member.userId) ? "No la ve" : "La ve"}
                </span>
              </span>
            </Checkbox>
          </li>
        ))}
      </ul>

      {setHiddenFrom.error && (
        <p role="alert" className="text-red-600">
          {setHiddenFrom.error.message}
        </p>
      )}
    </RecordingPageShell>
  );
}
