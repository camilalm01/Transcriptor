import { keepPreviousData, useInfiniteQuery, useQuery } from "@tanstack/react-query";

import { spacesService } from "../services/spacesService";
import type { Space, SpaceFilters } from "../types/spaces.types";
import { queryKeys } from "../../../lib/queryKeys";

type Role = "speaker" | "viewer";

const apiRole = (role: Role) => (role === "speaker" ? "owner" : "member");

/**
 * Reuniones paginadas (20 por página) para las listas: `data` ya viene aplanada y
 * `fetchNextPage` trae la siguiente página ("Cargar más").
 */
export function useSpaces(userId: string, role: Role, filters: SpaceFilters = {}) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.spaces.list(userId, role, filters),
    queryFn: ({ pageParam }) =>
      spacesService.listPage(apiRole(role), filters, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled: !!userId,
    placeholderData: keepPreviousData,
  });

  return {
    data: query.data?.pages.flatMap((page) => page.items) as Space[] | undefined,
    isLoading: query.isLoading,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  };
}

/** TODAS las reuniones: para los selectores ("¿en qué reunión guardo esto?"), no para listas. */
export function useAllSpaces(userId: string, role: Role) {
  return useQuery<Space[]>({
    queryKey: queryKeys.spaces.options(userId, role),
    queryFn: () => spacesService.list(apiRole(role)),
    enabled: !!userId,
  });
}
