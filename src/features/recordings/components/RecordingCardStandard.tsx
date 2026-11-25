import { Play } from "lucide-react";

import type { Recording } from "../types/recordings.types";
import RecordingStatusBadge from "./RecordingStatusBadge";
import RecordingCardMenu from "./RecordingCardMenu";
import type { RecordingCardActions } from "../utils/recordingMenu";

interface Props extends RecordingCardActions {
  recording: Recording;
  onOpen?: () => void;
}

export default function RecordingCardStandard({ recording, onOpen, ...actions }: Props) {
  return (
    <article className="flex w-full items-center gap-2 rounded-2xl border border-(--border) bg-(--surface) p-4 shadow-(--shadow-card) transition-colors hover:bg-(--surface-hover)">
      <button
        type="button"
        onClick={onOpen}
        className="flex min-w-0 flex-1 items-center gap-4 text-left"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-(--primary) text-(--text-on-primary)">
          <Play size={18} fill="currentColor" aria-hidden="true" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block wrap-break-words font-semibold">{recording.title}</span>
          <span className="block text-sm text-(--text-secondary)">
            {new Date(recording.createdAt).toLocaleDateString()} ·{" "}
            {Math.max(1, Math.round(recording.durationSec / 60))} min
          </span>
        </span>
      </button>

      <RecordingStatusBadge recording={recording} />
      <RecordingCardMenu recording={recording} {...actions} />
    </article>
  );
}
