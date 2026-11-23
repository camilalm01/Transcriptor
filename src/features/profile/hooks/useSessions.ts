import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { profileService } from "../services/profileService";
import { queryKeys } from "../../../lib/queryKeys";

export function useSessions() {
  return useQuery({
    queryKey: queryKeys.sessions,
    queryFn: () => profileService.listSessions(),
  });
}

export function useSessionActions() {
  const queryClient = useQueryClient();

  const refresh = () => queryClient.invalidateQueries({ queryKey: queryKeys.sessions });

  const revoke = useMutation({
    mutationFn: (id: string) => profileService.revokeSession(id),
    onSuccess: refresh,
  });

  const revokeOthers = useMutation({
    mutationFn: () => profileService.revokeOtherSessions(),
    onSuccess: refresh,
  });

  return { revoke, revokeOthers };
}
