import { keepPreviousData, useInfiniteQuery } from "@tanstack/react-query";

import { recordingsService } from "../services/recordingsService";
import type { Recording, RecordingsFilter } from "../types/recordings.types";
import { queryKeys } from "../../../lib/queryKeys";

/** Grabaciones paginadas (20 por página): `data` aplanada + `fetchNextPage` para "Cargar más". */
export function useRecordings(filters: RecordingsFilter = {}) {
  const query = useInfiniteQuery({
    queryKey: queryKeys.recordings.list(filters),
    queryFn: ({ pageParam }) =>
      recordingsService.getRecordingsPage(filters, pageParam),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor ?? undefined,
    placeholderData: keepPreviousData,
  });

  return {
    data: query.data?.pages.flatMap((page) => page.items) as Recording[] | undefined,
    isLoading: query.isLoading,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    fetchNextPage: query.fetchNextPage,
  };
}
