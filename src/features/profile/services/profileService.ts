import { api } from "../../../api/client";
import type { ApiUser, Me } from "../../../api/types";
import type { Session } from "../types/profile.types";

export const profileService = {
  /** Perfil con la cuota mensual de transcripción usada. */
  getMe(): Promise<Me> {
    return api<Me>("/users/me");
  },

  updateName(name: string): Promise<ApiUser> {
    return api<ApiUser>("/users/me", { method: "PATCH", json: { name } });
  },

  /** Cierra las sesiones de los demás dispositivos. */
  changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return api<void>("/users/me/password", {
      method: "POST",
      json: { currentPassword, newPassword },
    });
  },

  /** Borra todo: reuniones, grabaciones y resúmenes. Irreversible. */
  deleteAccount(password: string): Promise<void> {
    return api<void>("/users/me", { method: "DELETE", json: { password } });
  },

  /* ---------------- Dispositivos ---------------- */

  listSessions(): Promise<Session[]> {
    return api<Session[]>("/auth/sessions");
  },

  revokeSession(id: string): Promise<void> {
    return api<void>(`/auth/sessions/${id}`, { method: "DELETE" });
  },

  revokeOtherSessions(): Promise<void> {
    return api<void>("/auth/sessions", { method: "DELETE" });
  },
};
