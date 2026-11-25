import { useMemo } from "react";

import PageLoader from "../../../shared/components/ui/feedback/PageLoader";
import { sortByDate, type SortOption } from "../../../shared/utils/sortByDate";
import RecordingList from "../../recordings/components/RecordingList";
import { useFilteredRecordings } from "../../recordings/hooks/useFilteredRecordings";
import type { RecordingCardActions } from "../../recordings/utils/recordingMenu";
import type { Recording, RecordingTab } from "../../recordings/types/recordings.types";

interface Props {
  spaceId: string;
  variant: "simple" | "standard";
  tab?: RecordingTab;
  search?: string;
  sort?: SortOption;
  /** Si no se da, las tarjetas no muestran menú (quien solo escucha no edita nada). */
  actionsFor?: (recording: Recording) => RecordingCardActions;
}

/** Las grabaciones de una reunión (por pestaña, búsqueda y orden) con su "cargando" y "Cargar más". */
export default function SpaceRecordings({
  spaceId,
  variant,
  tab = "published",
  search,
  sort,
  actionsFor,
}: Props) {
  const list = useFilteredRecordings({ spaceId, tab, search });
  const sorted = useMemo(
    () => (sort ? sortByDate(list.recordings, sort) : list.recordings),
    [list.recordings, sort],
  );

  if (list.isLoading) return <PageLoader label="Cargando grabaciones..." />;

  return (
    <RecordingList
      variant={variant}
      recordings={sorted}
      hasNextPage={list.hasNextPage}
      isFetchingNextPage={list.isFetchingNextPage}
      onLoadMore={() => void list.fetchNextPage()}
      actionsFor={actionsFor}
    />
  );
}
