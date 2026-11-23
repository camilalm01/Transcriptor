import {useMutation, useQuery, useQueryClient} from "@tanstack/react-query";
import { spacesService } from "../services/spacesService";
import { queryKeys } from "../../../lib/queryKeys";

import type { MemberAction, MembershipStatus, SpaceSettings,} from "../types/spaces.types";

export function useCreateSpace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) =>
      spacesService.create(name),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.spaces.all,
      }),
  });
}

export function useJoinSpace() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (code: string) =>
      spacesService.join(code),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: queryKeys.memberships,
      }),
  });
}

export function useMyMemberships() {
  return useQuery({
    queryKey: queryKeys.memberships,
    queryFn: () =>
      spacesService.myMemberships(),
    refetchOnWindowFocus: true,
  });
}

export function useMembers(
  spaceId: string,
  status?: MembershipStatus
) {
  return useQuery({
    queryKey: queryKeys.spaces.members(spaceId, status),
    queryFn: () =>
      spacesService.listMembers(
        spaceId,
        status
      ),
    enabled: !!spaceId,
  });
}

/** Refresca reuniones, miembros y solicitudes: todo cuelga de `spaces` (y `memberships`). */
function useInvalidateSpaceQueries() {
  const queryClient = useQueryClient();

  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.spaces.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.memberships }),
    ]);
}

/** Salir de una reunión de la que se es miembro. */
export function useLeaveSpace(spaceId: string) {
  const invalidate = useInvalidateSpaceQueries();

  return useMutation({
    mutationFn: () => spacesService.leave(spaceId),
    onSuccess: () => invalidate(),
  });
}

export function useMemberActions(
  spaceId: string
) {
  const invalidate = useInvalidateSpaceQueries();

  const single = useMutation({
    mutationFn: ({
      userId,
      action,
    }: {
      userId: string;
      action: MemberAction;
    }) =>
      spacesService.decide(
        spaceId,
        userId,
        action
      ),

    onSuccess: () =>
      invalidate(),
  });

  const bulk = useMutation({
    mutationFn: ({
      action,
      userIds,
    }: {
      action: "approve" | "reject";
      userIds: string[];
    }) =>
      spacesService.bulkDecision(
        spaceId,
        action,
        userIds
      ),

    onSuccess: () =>
      invalidate(),
  });

  return {
    single,
    bulk,
  };
}

export function useSpaceSettings(
  spaceId: string
) {
  const invalidate = useInvalidateSpaceQueries();

  return useMutation({
    mutationFn: (
      settings: SpaceSettings
    ) =>
      spacesService.updateSettings(
        spaceId,
        settings
      ),

    onSuccess: () =>
      invalidate(),
  });
}

export function useInviteActions(
  spaceId: string
) {
  const invalidate =
    useInvalidateSpaceQueries();

  const rotate = useMutation({
    mutationFn: () =>
      spacesService.rotateInvite(
        spaceId
      ),

    onSuccess: () =>
      invalidate(),
  });

  const toggle = useMutation({
    mutationFn: (active: boolean) =>
      spacesService.updateInvite(
        spaceId,
        { active }
      ),

    onSuccess: () =>
      invalidate(),
  });

  return {
    rotate,
    toggle,
  };
}

export function useSpaceActions() {
  const invalidate =
    useInvalidateSpaceQueries();

  const updateSpace = useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: string;
      data: {
        name?: string;
        description?: string;
      };
    }) =>
      spacesService.update(
        id,
        data
      ),

    onSuccess: invalidate,
  });

  const deleteSpace = useMutation({
    mutationFn: (
      spaceId: string
    ) =>
      spacesService.delete(
        spaceId
      ),

    onSuccess: invalidate,
  });

  return {
    updateSpace,
    deleteSpace,
  };
}