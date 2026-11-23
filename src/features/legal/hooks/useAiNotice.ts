import { useQuery } from "@tanstack/react-query";

import { legalService } from "../services/legalService";
import { queryKeys } from "../../../lib/queryKeys";

export function useAiNotice() {
  return useQuery({
    queryKey: queryKeys.legal.aiNotice,
    queryFn: () => legalService.getAiNotice(),
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
}
