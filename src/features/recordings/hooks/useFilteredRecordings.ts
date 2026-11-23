import { useMemo } from "react";

import { useRecordings } from "./useRecordings";
import { filterRecordings } from "../utils/recordingFilters";
import type { RecordingTab } from "../types/recordings.types";

interface Params {
  spaceId: string;
  tab: RecordingTab;
  search?: string;
}

export function useFilteredRecordings({ spaceId, tab, search }: Params) {
  const {
    data: recordings = [],
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useRecordings({ spaceId, q: search });

  const filtered = useMemo(
    () => filterRecordings(recordings, tab),
    [recordings, tab]
  );

  return {
    recordings: filtered,
    isLoading,
    error,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  };
}
