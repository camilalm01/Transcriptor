import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import type { Recording } from "../types/recordings.types";

/** Grabaciones que el dueño movió a la papelera. */
export function useTrash() {
  return useQuery({
    queryKey: ["trash"],
    queryFn: () => recordingsService.getTrash(),
  });
}

export function useTrashActions() {
  const queryClient = useQueryClient();

  const refresh = () => {
    queryClient.invalidateQueries({ queryKey: ["trash"] });
    queryClient.invalidateQueries({ queryKey: ["recordings"] });
  };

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
