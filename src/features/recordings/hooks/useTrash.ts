import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import type { Recording } from "../types/recordings.types";
import { queryKeys } from "../../../lib/queryKeys";
import { useRecordingMutation } from "./useRecordingMutation";

/** Grabaciones que el dueño movió a la papelera. */
export function useTrash() {
  return useQuery({
    queryKey: queryKeys.recordings.trash,
    queryFn: () => recordingsService.getTrash(),
  });
}

export function useTrashActions() {
  const queryClient = useQueryClient();

  return {
    // La papelera cuelga de `recordings`: una sola invalidación refresca listas y papelera.
    restore: useRecordingMutation((id: string) => recordingsService.restore(id)),
    deleteForever: useRecordingMutation((id: string) => recordingsService.deleteForever(id)),

    /** No hay un endpoint para vaciar: se borran una por una. */
    emptyTrash: useMutation({
      mutationFn: async (items: Recording[]) => {
        for (const item of items) await recordingsService.deleteForever(item.id);
      },
      onSettled: () => queryClient.invalidateQueries({ queryKey: queryKeys.recordings.all }),
    }),
  };
}
