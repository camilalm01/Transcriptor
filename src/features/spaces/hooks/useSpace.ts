import { useQuery } from "@tanstack/react-query";

import { spacesService } from "../services/spacesService";
import { queryKeys } from "../../../lib/queryKeys";

export function useSpace(
  spaceId?: string
) {
  return useQuery({
    queryKey: queryKeys.spaces.detail(spaceId),
    queryFn: () =>
      spacesService.getById(spaceId!),
    enabled: !!spaceId,
  });
}