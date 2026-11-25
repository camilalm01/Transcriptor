import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "../../../lib/queryKeys";
import { useCursorQuery } from "../../../lib/useCursorQuery";
import { spacesService } from "../services/spacesService";
import type { Space, SpaceFilters } from "../types/spaces.types";

type Role = "speaker" | "viewer";

const apiRole = (role: Role) => (role === "speaker" ? "owner" : "member");

/**
 * Reuniones paginadas (20 por página) para las listas: `items` ya viene aplanada y
 * `fetchNextPage` trae la siguiente página ("Cargar más").
 */
export function useSpaces(userId: string, role: Role, filters: SpaceFilters = {}) {
  return useCursorQuery<Space>({
    queryKey: queryKeys.spaces.list(userId, role, filters),
    fetchPage: (cursor) => spacesService.listPage(apiRole(role), filters, cursor),
    enabled: !!userId,
    keepPrevious: true,
  });
}

/** TODAS las reuniones: para los selectores ("¿en qué reunión guardo esto?"), no para listas. */
export function useAllSpaces(userId: string, role: Role) {
  return useQuery<Space[]>({
    queryKey: queryKeys.spaces.options(userId, role),
    queryFn: () => spacesService.list(apiRole(role)),
    enabled: !!userId,
  });
}
