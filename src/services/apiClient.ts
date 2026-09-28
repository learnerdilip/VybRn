/**
 * Centralized HTTP client for the Vyb backend.
 * Base URL is read from EXPO_PUBLIC_API_URL (set in .env).
 * Every authenticated request automatically injects the Bearer token.
 */

import AsyncStorage from "@react-native-async-storage/async-storage";

export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ?? "http://0.0.0.0:8000";

const TOKEN_KEY = "vyb-auth-tokens-v1";

// ---------------------------------------------------------------------------
// Token helpers
// ---------------------------------------------------------------------------

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
};

export async function getStoredTokens(): Promise<AuthTokens | null> {
  try {
    const raw = await AsyncStorage.getItem(TOKEN_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthTokens;
  } catch {
    return null;
  }
}

export async function storeTokens(tokens: AuthTokens): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, JSON.stringify(tokens));
}

export async function clearTokens(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

// ---------------------------------------------------------------------------
// Core request helper
// ---------------------------------------------------------------------------

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE" | "PUT";
  body?: unknown;
  auth?: boolean;
  /** Override the base URL (used internally for token refresh loops). */
  baseUrl?: string;
};

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function buildHeaders(auth: boolean): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (auth) {
    const tokens = await getStoredTokens();
    if (tokens?.accessToken) {
      headers["Authorization"] = `Bearer ${tokens.accessToken}`;
    }
  }
  return headers;
}

/**
 * Core fetch wrapper. Throws ApiError on non-2xx responses.
 */
export async function apiRequest<T = unknown>(
  path: string,
  { method = "GET", body, auth = false, baseUrl }: RequestOptions = {},
): Promise<T> {
  const url = `${baseUrl ?? API_BASE_URL}${path}`;
  const headers = await buildHeaders(auth);

  const response = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let errorBody: unknown;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = await response.text().catch(() => undefined);
    }
    throw new ApiError(
      response.status,
      `API ${method} ${path} failed: ${response.status}`,
      errorBody,
    );
  }

  // Some endpoints (e.g. webhook) return empty bodies
  const text = await response.text();
  if (!text) return undefined as T;

  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}
