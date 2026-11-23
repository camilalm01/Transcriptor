import { useCallback, useSyncExternalStore } from "react";

import { resourceLinksStore } from "../services/resourceLinksStore";

/** Enlaces de recursos de una grabación (se actualizan solos al agregar o quitar). */
export function useResourceLinks(recordingId: string) {
  const links = useSyncExternalStore(
    resourceLinksStore.subscribe,
    () => resourceLinksStore.get(recordingId)
  );

  const add = useCallback(
    (title: string, url: string) => resourceLinksStore.add(recordingId, title, url),
    [recordingId]
  );

  const remove = useCallback(
    (resourceId: string) => resourceLinksStore.remove(recordingId, resourceId),
    [recordingId]
  );

  return { links, add, remove };
}
