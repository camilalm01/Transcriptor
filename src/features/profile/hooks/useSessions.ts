import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { profileService } from "../services/profileService";

export function useSessions() {
  return useQuery({
    queryKey: ["sessions"],
    queryFn: () => profileService.listSessions(),
  });
}

export function useSessionActions() {
  const queryClient = useQueryClient();

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["sessions"] });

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
