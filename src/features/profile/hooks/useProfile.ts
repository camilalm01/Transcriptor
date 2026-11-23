import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../../contexts/auth/useAuth";
import { profileService } from "../services/profileService";
import { queryKeys } from "../../../lib/queryKeys";

export function useMe() {
  return useQuery({
    queryKey: queryKeys.me,
    queryFn: () => profileService.getMe(),
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ current, next }: { current: string; next: string }) =>
      profileService.changePassword(current, next),

    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.sessions }),
  });
}

export function useDeleteAccount() {
  const { logout } = useAuth();

  return useMutation({
    mutationFn: (password: string) => profileService.deleteAccount(password),

    // La cuenta ya no existe en el servidor: se limpia el estado local.
    onSuccess: () => logout(),
  });
}
