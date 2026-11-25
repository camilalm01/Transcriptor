import { keepPreviousData, useInfiniteQuery, type QueryKey } from "@tanstack/react-query";

import type { Page } from "../api/pagination";

interface CursorQueryOptions<T> {
  queryKey: QueryKey;
  fetchPage: (cursor: string | null) => Promise<Page<T>>;
  enabled?: boolean;
  /** Mientras llegan los resultados de otro filtro se sigue mostrando la lista anterior. */
  keepPrevious?: boolean;
}

/** Lista paginada por cursor ("Cargar más"): `items` ya viene aplanada. */
export function useCursorQuery<T>({
  queryKey,
  fetchPage,
  enabled,
  keepPrevious,
}: CursorQueryOptions<T>) {
  const query = useInfiniteQuery({
    queryKey,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    enabled,
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  });

  return {
    items: query.data?.pages.flatMap((page) => page.items) ?? [],
    isLoading: query.isLoading,
    isPending: query.isPending,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  };
}

/** Lo que las listas necesitan de una consulta paginada (se pasa entera a las vistas). */
export type CursorList<T> = ReturnType<typeof useCursorQuery<T>>;
