import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { useAuth } from "../../../contexts/auth/useAuth";
import { profileService } from "../services/profileService";

export function useMe() {
  return useQuery({
    queryKey: ["me"],
    queryFn: () => profileService.getMe(),
  });
}

export function useUpdateName() {
  const queryClient = useQueryClient();
  const { login } = useAuth();

  return useMutation({
    mutationFn: (name: string) => profileService.updateName(name),

    onSuccess: (user) => {
      login(user); // el nombre también se muestra en el resto de la app
      queryClient.invalidateQueries({ queryKey: ["me"] });
    },
  });
}

export function useChangePassword() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ current, next }: { current: string; next: string }) =>
      profileService.changePassword(current, next),

    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["sessions"] }),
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
