import { useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import type { InfiniteData, QueryClient } from "@tanstack/react-query";

import type { Page } from "../../api/pagination";
import { queryKeys } from "../../lib/queryKeys";
import type { Recording } from "../../features/recordings/types/recordings.types";
import { useSocketEvent } from "./useSocketEvent";
import type {
  MembershipDecidedEvent,
  MembershipRequestedEvent,
  RecordingDoneEvent,
  RecordingStatusEvent,
  SpaceDeletedEvent,
} from "./realtimeEvents";

const patchRecording = (recording: Recording, event: RecordingStatusEvent): Recording =>
  recording.id === event.recordingId
    ? {
        ...recording,
        status: event.status,
        progress: { ...recording.progress, ...event.progress },
        error: event.error ?? null,
      }
    : recording;

/**
 * El servidor avisa del progreso en cada fragmento (cientos de veces en una subida larga):
 * el avance se escribe directo en la caché y solo un cambio de estado vuelve a pedir las listas.
 */
function applyStatus(queryClient: QueryClient, event: RecordingStatusEvent) {
  queryClient.setQueryData<Recording>(
    queryKeys.recordings.detail(event.recordingId),
    (old) => old && patchRecording(old, event),
  );

  queryClient.setQueriesData<InfiniteData<Page<Recording>>>(
    { queryKey: ["recordings", "list"] },
    (data) =>
      data && {
        ...data,
        pages: data.pages.map((page) => ({
          ...page,
          items: page.items.map((item) => patchRecording(item, event)),
        })),
      },
  );
}

/**
 * Mantiene la caché al día con lo que avisa el servidor, para que nadie tenga que recargar la
 * página. Es barato a propósito: se invalidan raíces (`spaces`, `recordings`) y TanStack Query
 * solo vuelve a pedir las consultas que están en pantalla.
 */
export function useRealtimeSync() {
  const queryClient = useQueryClient();
  const lastStatus = useRef(new Map<string, string>());

  const refreshRecordings = () =>
    void queryClient.invalidateQueries({ queryKey: queryKeys.recordings.all });

  const refreshSpaces = () =>
    void queryClient.invalidateQueries({ queryKey: queryKeys.spaces.all });

  useSocketEvent<RecordingStatusEvent>("recording.status", (event) => {
    applyStatus(queryClient, event);

    if (lastStatus.current.get(event.recordingId) !== event.status) {
      lastStatus.current.set(event.recordingId, event.status);
      refreshRecordings();
    }
  });

  useSocketEvent<RecordingDoneEvent>("recording.transcribed", refreshRecordings);

  useSocketEvent<RecordingDoneEvent>("recording.ready", () => {
    refreshRecordings();
    // La cuota mensual cambia cuando termina una transcripción.
    void queryClient.invalidateQueries({ queryKey: queryKeys.me });
  });

  // Una clase empezó a transmitirse: "En vivo" y el aviso salen al instante, sin esperar al sondeo.
  useSocketEvent(
    "recording.live",
    () => void queryClient.invalidateQueries({ queryKey: queryKeys.recordings.liveAll }),
  );

  useSocketEvent<MembershipRequestedEvent>("membership.requested", refreshSpaces);

  useSocketEvent<MembershipDecidedEvent>("membership.decided", () => {
    refreshSpaces();
    refreshRecordings();
    void queryClient.invalidateQueries({ queryKey: queryKeys.memberships });
  });

  useSocketEvent<SpaceDeletedEvent>("space.deleted", () => {
    refreshSpaces();
    refreshRecordings();
    void queryClient.invalidateQueries({ queryKey: queryKeys.memberships });
  });
}
