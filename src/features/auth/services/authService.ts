import { api, ApiError, setAccessToken } from "../../../api/client";
import type {
  ApiUser,
  LoginResponse,
  MessageResponse,
  MfaEnableResponse,
  MfaSetupResponse,
  SessionResponse,
} from "../../../api/types";

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

/**
 * Resultado del primer paso del login:
 * - session: usuario normal, la sesión ya está abierta.
 * - mfa: superadmin. La contraseña era correcta, falta el 2.º paso
 *   (`setup` = primera vez, hay que escanear el QR).
 */
export type LoginResult =
  | { kind: "session"; user: ApiUser }
  | { kind: "mfa"; mfaToken: string; setup: boolean };

function openSession(data: LoginResponse): ApiUser {
  if (!data.accessToken || !data.user) {
    throw new ApiError(
      500,
      "INVALID_SESSION",
      "El servidor no devolvió una sesión válida."
    );
  }

  setAccessToken(data.accessToken);
  return data.user;
}

export const authService = {
  async login(email: string, password: string): Promise<LoginResult> {
    const data = await api<LoginResponse>("/auth/login", {
      method: "POST",
      json: { email, password },
    });

    // El superadmin recibe mfaToken (vale 5 minutos) en vez de sesión.
    if (data.mfaToken) {
      return {
        kind: "mfa",
        mfaToken: data.mfaToken,
        setup: Boolean(data.mfaSetupRequired),
      };
    }

    return { kind: "session", user: openSession(data) };
  },

  /** 2.º paso: código TOTP de 6 dígitos o código de respaldo de 10 caracteres. */
  async loginMfa(mfaToken: string, code: string): Promise<ApiUser> {
    const data = await api<LoginResponse>("/auth/login/mfa", {
      method: "POST",
      json: { mfaToken, code },
    });

    return openSession(data);
  },

  /** Primera vez: pide el QR para la app autenticadora (idempotente mientras no esté activo). */
  mfaSetup(mfaToken: string): Promise<MfaSetupResponse> {
    return api<MfaSetupResponse>("/auth/mfa/setup", {
      method: "POST",
      json: { mfaToken },
    });
  },

  /**
   * Confirma el primer código y activa el 2FA. NO abre la sesión local:
   * primero hay que mostrar los códigos de respaldo (solo salen una vez).
   */
  mfaEnable(mfaToken: string, code: string): Promise<MfaEnableResponse> {
    return api<MfaEnableResponse>("/auth/mfa/enable", {
      method: "POST",
      json: { mfaToken, code },
    });
  },

  /** Guarda el token de acceso devuelto por mfaEnable una vez vistos los códigos. */
  completeMfaSetup(session: SessionResponse): ApiUser {
    setAccessToken(session.accessToken);
    return session.user;
  },

  async refresh(): Promise<ApiUser> {
    const data = await api<SessionResponse>(
      "/auth/refresh",
      {
        method: "POST",
      }
    );

    setAccessToken(data.accessToken);

    return data.user;
  },

  register(data: RegisterRequest
  ): Promise<MessageResponse> {
    return api<MessageResponse>("/auth/register",
      {
        method: "POST",
        json: {...data, acceptTerms: true,},
      }
    );
  },

  verifyEmail(token: string
  ): Promise<MessageResponse> {
    return api<MessageResponse>("/auth/verify-email",
      {
        method: "POST",
        json: { token },
      }
    );
  },

  resendVerification(email: string
  ): Promise<MessageResponse> {
    return api<MessageResponse>("/auth/resend-verification",
      {
        method: "POST",
        json: { email },
      }
    );
  },

  forgotPassword(email: string
  ): Promise<MessageResponse> {
    return api<MessageResponse>("/auth/forgot-password",
      {
        method: "POST",
        json: { email },
      }
    );
  },

  changePassword(currentPassword: string, newPassword: string): Promise<void> {
    return api<void>("/users/me/password", {
      method: "POST",
      json: { currentPassword, newPassword },
    });
  },

  resetPassword(token: string, newPassword: string
  ): Promise<MessageResponse> {
    return api<MessageResponse>("/auth/reset-password",
      {
        method: "POST",
        json: {token, newPassword,
        },
      }
    );
  },

  me(): Promise<ApiUser> {
    return api<ApiUser>("/users/me"
    );
  },

  async logout(): Promise<void> {
    try {
      await api<void>(
        "/auth/logout",
        {
          method: "POST",
        }
      );
    } finally {
      setAccessToken(null);
    }
  },
};
