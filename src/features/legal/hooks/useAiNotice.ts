import { useQuery } from "@tanstack/react-query";

import { legalService } from "../services/legalService";

export function useAiNotice() {
  return useQuery({
    queryKey: ["legal", "ai-notice"],
    queryFn: () => legalService.getAiNotice(),
    staleTime: 60 * 60 * 1000,
    retry: false,
  });
}
