import { useMemo } from "react";

import { useRecordings } from "./useRecordings";
import { filterRecordings } from "../utils/recordingFilters";
import type { RecordingTab } from "../types/recordings.types";

interface Params {
  spaceId: string;
  tab: RecordingTab;
  search?: string;
}

/** Las grabaciones de una reunión que corresponden a una pestaña (publicadas, por publicar, procesando). */
export function useFilteredRecordings({ spaceId, tab, search }: Params) {
  const { items, ...rest } = useRecordings({ spaceId, q: search });
  const recordings = useMemo(() => filterRecordings(items, tab), [items, tab]);

  return { ...rest, recordings };
}
