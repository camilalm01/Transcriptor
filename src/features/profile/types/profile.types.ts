export interface Session {
  id: string;
  userAgent: string;
  ip: string;
  createdAt: string;
  lastUsedAt: string;
  /** true en la sesión desde la que se consulta. */
  current: boolean;
}
