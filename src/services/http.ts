import {
  InvalidPhoneError,
  OtpInvalidError,
  OtpRateLimitError,
} from "@/services/errors";
import type { ApiErrorBody, ApiSuccessEnvelope } from "@/services/openapiTypes";
import {
  clearAccessToken,
  getAccessToken,
  setAccessToken,
} from "@/services/tokenStore";

/** Real mode calls same-origin Nuxt BFF; mock mode does not use this client. */
const API_BASE = "/api";

export class ApiRequestError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
  }
}

function mapErrorBody(status: number, body: ApiErrorBody | null): Error {
  const msg = body?.error ?? "Something went wrong. Please try again.";
  if (status === 429) return new OtpRateLimitError(msg);
  if (status === 400) {
    if (/otp/i.test(msg)) return new OtpInvalidError(msg);
    if (/mobile|msisdn|phone/i.test(msg)) return new InvalidPhoneError(msg);
  }
  if (status === 401 && /otp/i.test(msg)) return new OtpInvalidError(msg);
  return new ApiRequestError(msg, status);
}

export function apiUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${API_BASE}${normalized}`;
}

export interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  /** Skip Bearer header (public auth routes before login). */
  skipAuth?: boolean;
  /** Skip automatic refresh retry on 401. */
  skipRefresh?: boolean;
}

async function parseJson<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

let refreshPromise: Promise<boolean> | null = null;

async function tryRefresh(): Promise<boolean> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch(apiUrl("/auth/refresh"), {
        method: "POST",
        credentials: "include",
      });
      if (!res.ok) {
        clearAccessToken();
        return false;
      }
      const body = await parseJson<ApiSuccessEnvelope<{ access_token: string; expires_in: number }>>(res);
      if (body?.success && body.data.access_token) {
        setAccessToken(body.data.access_token, body.data.expires_in);
        return true;
      }
      clearAccessToken();
      return false;
    } catch {
      clearAccessToken();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, skipAuth, skipRefresh, headers: extraHeaders, ...init } = options;

  const headers = new Headers(extraHeaders);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!skipAuth) {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !skipAuth && !skipRefresh) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return apiRequest<T>(path, { ...options, skipRefresh: true });
    }
  }

  const json = await parseJson<ApiSuccessEnvelope<T> | ApiErrorBody | T>(res);

  if (!res.ok) {
    const errBody =
      json && typeof json === "object" && "success" in json && json.success === false
        ? (json as ApiErrorBody)
        : null;
    throw mapErrorBody(res.status, errBody);
  }

  if (json && typeof json === "object" && "success" in json) {
    const envelope = json as ApiSuccessEnvelope<T> | ApiErrorBody;
    if (envelope.success === false) {
      throw mapErrorBody(res.status, envelope);
    }
    return envelope.data;
  }

  return json as T;
}

/** Unwrap endpoints that return ApiSuccessSimple at top level (send-otp). */
export async function apiRequestRaw<T>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const { body, skipAuth, skipRefresh, headers: extraHeaders, ...init } = options;

  const headers = new Headers(extraHeaders);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (!skipAuth) {
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  const res = await fetch(apiUrl(path), {
    ...init,
    headers,
    credentials: "include",
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && !skipAuth && !skipRefresh) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      return apiRequestRaw<T>(path, { ...options, skipRefresh: true });
    }
  }

  const json = await parseJson<T | ApiErrorBody>(res);
  if (!res.ok) {
    const errBody =
      json && typeof json === "object" && "success" in json && (json as ApiErrorBody).success === false
        ? (json as ApiErrorBody)
        : null;
    throw mapErrorBody(res.status, errBody);
  }
  return json as T;
}

export { tryRefresh };
