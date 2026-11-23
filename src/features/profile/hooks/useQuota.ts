import { useMe } from "./useProfile";

/** Cuota mensual del usuario (GET /users/me), o undefined mientras carga. */
export function useQuota() {
  const { data } = useMe();
  return data?.quota;
}

