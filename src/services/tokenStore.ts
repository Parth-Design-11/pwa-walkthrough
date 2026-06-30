/** In-memory JWT access token (refresh uses HttpOnly cookie). */

let accessToken: string | null = null;
let expiresAt = 0;

export function getAccessToken(): string | null {
  if (!accessToken) return null;
  if (expiresAt > 0 && Date.now() >= expiresAt) return null;
  return accessToken;
}

export function setAccessToken(token: string, expiresInSeconds: number): void {
  accessToken = token;
  // Refresh 30s before expiry.
  expiresAt = Date.now() + Math.max(0, expiresInSeconds - 30) * 1000;
}

export function clearAccessToken(): void {
  accessToken = null;
  expiresAt = 0;
}

export function isAccessTokenExpired(): boolean {
  if (!accessToken) return true;
  return expiresAt > 0 && Date.now() >= expiresAt;
}
