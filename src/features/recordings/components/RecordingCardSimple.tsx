import { ChevronRight } from "lucide-react";

import type { Recording } from "../types/recordings.types";
import RecordingStatusBadge from "./RecordingStatusBadge";
import RecordingCardMenu from "./RecordingCardMenu";
import type { RecordingCardActions } from "../utils/recordingMenu";

interface Props extends RecordingCardActions {
  recording: Recording;
  onOpen?: () => void;
}

export default function RecordingCardSimple({ recording, onOpen, ...actions }: Props) {
  return (
    <article className="w-full space-y-3 rounded-2xl border border-(--border) bg-(--surface) p-4 shadow-(--shadow-card) transition-colors hover:bg-(--surface-hover)">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="flex min-h-14 min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="min-w-0 flex-1">
            <span className="block wrap-break-words text-lg font-bold">{recording.title}</span>
            <span className="block text-(--text-secondary)">
              {new Date(recording.createdAt).toLocaleDateString()}
            </span>
          </span>
          
          <RecordingStatusBadge recording={recording} />

          <ChevronRight size={24} className="shrink-0" aria-hidden="true" />
          <span className="sr-only">Abrir</span>
        </button>
      </div>

    </article>
  );
}
