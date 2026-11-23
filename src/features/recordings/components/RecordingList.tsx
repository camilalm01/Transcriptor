import { useNavigate } from "react-router-dom";

import LoadMoreButton from "../../../shared/components/ui/buttons/LoadMoreButton";
import type { Recording } from "../types/recordings.types";
import RecordingCardSimple from "./RecordingCardSimple";
import RecordingCardStandard from "./RecordingCardStandard";
import type { RecordingCardActions } from "../utils/recordingMenu";

interface Props {
  recordings: Recording[];
  variant: "simple" | "standard";
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
  /** Si no se da, las tarjetas no muestran menú (por ejemplo, para quien solo ve las grabaciones). */
  actionsFor?: (recording: Recording) => RecordingCardActions;
  emptyMessage?: string;
}

/** Lista de grabaciones de un espacio, igual para las vistas simple y estándar. */
export default function RecordingList({
  recordings,
  variant,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
  actionsFor,
  emptyMessage = "Todavía no hay grabaciones aquí.",
}: Props) {
  const navigate = useNavigate();
  const Card = variant === "simple" ? RecordingCardSimple : RecordingCardStandard;

  return (
    <div className="space-y-3">
      {recordings.length === 0 && (
        <p className="py-6 text-center text-(--text-secondary)">{emptyMessage}</p>
      )}

      <ul className="space-y-3">
        {recordings.map((recording) => (
          <li key={recording.id}>
            <Card
              recording={recording}
              onOpen={() => navigate(`/recordings/${recording.id}/details`)}
              {...actionsFor?.(recording)}
            />
          </li>
        ))}
      </ul>

      <LoadMoreButton
        hasNextPage={hasNextPage}
        loading={isFetchingNextPage}
        onClick={onLoadMore}
        loaded={recordings.length}
        noun="grabaciones"
      />
    </div>
  );
}
