import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { spacesService } from "../services/spacesService";
import type { SpaceColor } from "../types/spaces.types";
import { queryKeys } from "../../../lib/queryKeys";

function useRefreshSpaces() {
  const queryClient = useQueryClient();

  return () => queryClient.invalidateQueries({ queryKey: queryKeys.spaces.all });
}

/** Marcar / quitar un espacio de favoritos (es personal de cada usuario). */
export function useFavorite() {
  const refresh = useRefreshSpaces();

  return useMutation({
    mutationFn: ({ id, favorite }: { id: string; favorite: boolean }) =>
      favorite ? spacesService.addFavorite(id) : spacesService.removeFavorite(id),

    onSuccess: refresh,
  });
}

/** Cambiar el color de la carpeta solo para mí. */
export function useSpaceColor() {
  const refresh = useRefreshSpaces();

  return useMutation({
    mutationFn: ({ id, color }: { id: string; color: SpaceColor }) =>
      spacesService.setColor(id, color),

    onSuccess: refresh,
  });
}

/** Historial de miembros (solo dueño). */
export function useMemberEvents(spaceId: string, enabled = true) {
  return useQuery({
    queryKey: queryKeys.spaces.memberEvents(spaceId),
    queryFn: () => spacesService.listMemberEvents(spaceId),
    enabled: !!spaceId && enabled,
  });
}
