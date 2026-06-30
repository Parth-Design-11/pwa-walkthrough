import type { H3Event } from "h3";

export class WalletApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "WalletApiError";
    this.status = status;
  }
}

export function mapWalletError(status: number, message: string): WalletApiError {
  return new WalletApiError(message || "Something went wrong. Please try again.", status);
}

export interface ApiSuccessEnvelope<T> {
  success: true;
  data: T;
}

export interface ApiErrorBody {
  success: false;
  error: string;
}

function walletBaseUrl(): string {
  const config = useRuntimeConfig();
  const base = String(config.walletApiBase || "").replace(/\/$/, "");
  if (!base) {
    throw createError({
      statusCode: 500,
      statusMessage: "WALLET_API_BASE_URL is not configured",
    });
  }
  return base;
}

function upstreamUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${walletBaseUrl()}${normalized}`;
}

function forwardRequestHeaders(event: H3Event, extra?: HeadersInit): Headers {
  const headers = new Headers(extra);
  const authorization = getHeader(event, "authorization");
  if (authorization) headers.set("Authorization", authorization);
  const cookie = getHeader(event, "cookie");
  if (cookie) headers.set("Cookie", cookie);
  if (!headers.has("Content-Type")) {
    headers.set("Accept", "application/json");
  }
  return headers;
}

function forwardSetCookies(event: H3Event, response: Response): void {
  const anyHeaders = response.headers as Headers & {
    getSetCookie?: () => string[];
  };
  const setCookies =
    typeof anyHeaders.getSetCookie === "function"
      ? anyHeaders.getSetCookie()
      : response.headers.get("set-cookie")
        ? [response.headers.get("set-cookie") as string]
        : [];

  for (const value of setCookies) {
    if (value) appendHeader(event, "set-cookie", value);
  }
}

async function parseJson<T>(response: Response): Promise<T | null> {
  const text = await response.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export interface WalletProxyInit extends Omit<RequestInit, "body"> {
  body?: unknown;
}

/** Proxy Wallet API and unwrap `{ success, data }` envelope. */
export async function proxyWalletData<T>(
  event: H3Event,
  path: string,
  init: WalletProxyInit = {}
): Promise<T> {
  const { body, headers: extraHeaders, ...rest } = init;
  const headers = forwardRequestHeaders(event, extraHeaders);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(upstreamUrl(path), {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  forwardSetCookies(event, response);

  const json = await parseJson<ApiSuccessEnvelope<T> | ApiErrorBody | T>(response);

  if (!response.ok) {
    const errBody =
      json && typeof json === "object" && "success" in json && json.success === false
        ? json
        : null;
    const message = errBody?.error ?? "Something went wrong. Please try again.";
    throw createError({
      statusCode: response.status,
      statusMessage: message,
      data: { success: false, error: message },
    });
  }

  if (json && typeof json === "object" && "success" in json) {
    const envelope = json as ApiSuccessEnvelope<T> | ApiErrorBody;
    if (envelope.success === false) {
      throw createError({
        statusCode: response.status,
        statusMessage: envelope.error,
        data: envelope,
      });
    }
    return envelope.data;
  }

  return json as T;
}

/** Proxy endpoints that return a top-level success object (send-otp). */
export async function proxyWalletRaw<T>(
  event: H3Event,
  path: string,
  init: WalletProxyInit = {}
): Promise<T> {
  const { body, headers: extraHeaders, ...rest } = init;
  const headers = forwardRequestHeaders(event, extraHeaders);
  if (body !== undefined && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(upstreamUrl(path), {
    ...rest,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  forwardSetCookies(event, response);
  const json = await parseJson<T | ApiErrorBody>(response);

  if (!response.ok) {
    const errBody =
      json && typeof json === "object" && "success" in json && (json as ApiErrorBody).success === false
        ? (json as ApiErrorBody)
        : null;
    const message = errBody?.error ?? "Something went wrong. Please try again.";
    throw createError({
      statusCode: response.status,
      statusMessage: message,
      data: { success: false, error: message },
    });
  }

  return json as T;
}

/** Forward query string from incoming request to upstream path. */
export function withIncomingQuery(event: H3Event, upstreamPath: string): string {
  const query = getQuery(event);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value)) {
      for (const item of value) params.append(key, String(item));
    } else {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${upstreamPath}?${qs}` : upstreamPath;
}
