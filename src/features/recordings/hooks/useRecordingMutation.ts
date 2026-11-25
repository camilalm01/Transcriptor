import { useMutation, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "../../../lib/queryKeys";

/**
 * Mutación sobre grabaciones: al terminar se refrescan listas, papelera, detalle, transcripción
 * y resumen (todo cuelga de `recordings`, y solo se vuelven a pedir las consultas en pantalla).
 */
export function useRecordingMutation<V>(
  mutationFn: (variables: V) => Promise<unknown>,
  onDone?: (variables: V) => void,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    // Sin `onDone` la mutación espera a que se refresque la caché (la pantalla ve datos nuevos al terminar).
    onSuccess: (_data, variables) => {
      const refreshed = queryClient.invalidateQueries({ queryKey: queryKeys.recordings.all });
      if (!onDone) return refreshed;
      onDone(variables);
    },
  });
}
