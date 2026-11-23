export type UserRole =
  | "USER"
  | "ADMIN"
  | "SUPERADMIN";

export interface ApiUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface SessionResponse {
  accessToken: string;
  user: ApiUser;
  mfaRequired: boolean;
  mfaSetupRequired: boolean;
  mfaToken?: string;
}

/**
 * Respuesta de /auth/login:
 * cuando MFA está habilitado puede venir mfaToken
 * en lugar de accessToken.
 */
export interface LoginResponse {
  accessToken?: string;
  user?: ApiUser;
  mfaRequired?: boolean;
  mfaSetupRequired?: boolean;
  mfaToken?: string;
}

/** GET-like POST /auth/mfa/setup: QR para la app autenticadora (superadmin, primera vez). */
export interface MfaSetupResponse {
  otpauthUri: string;
  qrDataUrl: string;
}

/** POST /auth/mfa/enable: abre la sesión y entrega los códigos de respaldo (una sola vez). */
export interface MfaEnableResponse extends SessionResponse {
  backupCodes: string[];
}

export interface MessageResponse {
  message: string;
}
/** Perfil con la cuota mensual de transcripción (GET /users/me). */
export interface Me extends ApiUser {
  quota: {
    monthlyMinutes: number;
    usedMinutes: number;
    periodStart: string;
  };
}