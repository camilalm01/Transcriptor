import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { spacesService } from "../services/spacesService";
import { queryKeys } from "../../../lib/queryKeys";

import type { MemberAction, MembershipStatus, SpaceSettings } from "../types/spaces.types";

export function useCreateSpace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => spacesService.create(name),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.spaces.all,
      }),
  });
}

export function useJoinSpace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) => spacesService.join(code),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.memberships,
      }),
  });
}

export function useMyMemberships() {
  return useQuery({
    queryKey: queryKeys.memberships,
    queryFn: () => spacesService.myMemberships(),
    refetchOnWindowFocus: true,
  });
}

/** Cuántas solicitudes de ingreso que envié siguen esperando respuesta. */
export function usePendingMembershipCount() {
  const { data = [] } = useMyMemberships();
  return data.filter((membership) => membership.status === "PENDING").length;
}

export function useMembers(spaceId: string, status?: MembershipStatus) {
  return useQuery({
    queryKey: queryKeys.spaces.members(spaceId, status),
    queryFn: () => spacesService.listMembers(spaceId, status),
    enabled: !!spaceId,
  });
}

/** Mutación sobre reuniones: al terminar se refrescan reuniones, miembros y solicitudes (cuelgan de `spaces` y `memberships`). */
function useSpaceMutation<V, R>(mutationFn: (variables: V) => Promise<R>) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.spaces.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.memberships }),
      ]),
  });
}

/** Salir de una reunión de la que se es miembro. */
export const useLeaveSpace = (spaceId: string) =>
  useSpaceMutation(() => spacesService.leave(spaceId));

export function useMemberActions(spaceId: string) {
  return {
    single: useSpaceMutation(({ userId, action }: { userId: string; action: MemberAction }) =>
      spacesService.decide(spaceId, userId, action),
    ),
    bulk: useSpaceMutation(
      ({ action, userIds }: { action: "approve" | "reject"; userIds: string[] }) =>
        spacesService.bulkDecision(spaceId, action, userIds),
    ),
  };
}

export const useSpaceSettings = (spaceId: string) =>
  useSpaceMutation((settings: SpaceSettings) => spacesService.updateSettings(spaceId, settings));

export function useInviteActions(spaceId: string) {
  return {
    rotate: useSpaceMutation(() => spacesService.rotateInvite(spaceId)),
    toggle: useSpaceMutation((active: boolean) => spacesService.updateInvite(spaceId, { active })),
  };
}

export function useSpaceActions() {
  return {
    updateSpace: useSpaceMutation(
      ({ id, data }: { id: string; data: { name?: string; description?: string } }) =>
        spacesService.update(id, data),
    ),
    deleteSpace: useSpaceMutation((spaceId: string) => spacesService.delete(spaceId)),
  };
}
