import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import type { Recording } from "../types/recordings.types";
import { queryKeys } from "../../../lib/queryKeys";

/** Grabaciones que el dueño movió a la papelera. */
export function useTrash() {
  return useQuery({
    queryKey: queryKeys.recordings.trash,
    queryFn: () => recordingsService.getTrash(),
  });
}

export function useTrashActions() {
  const queryClient = useQueryClient();

  // La papelera cuelga de `recordings`: una sola invalidación refresca listas y papelera.
  const refresh = () =>
    queryClient.invalidateQueries({ queryKey: queryKeys.recordings.all });

  const restore = useMutation({
    mutationFn: (recordingId: string) => recordingsService.restore(recordingId),
    onSuccess: refresh,
  });

  const deleteForever = useMutation({
    mutationFn: (recordingId: string) =>
      recordingsService.deleteForever(recordingId),
    onSuccess: refresh,
  });

  /** No hay un endpoint para vaciar: se borran una por una. */
  const emptyTrash = useMutation({
    mutationFn: async (items: Recording[]) => {
      for (const item of items) {
        await recordingsService.deleteForever(item.id);
      }
    },
    onSettled: refresh,
  });

  return { restore, deleteForever, emptyTrash };
}
