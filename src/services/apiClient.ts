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

async function buildHeaders(
  auth: boolean,
  extraHeaders?: Record<string, string>,
): Promise<Record<string, string>> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...extraHeaders,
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

// ---------------------------------------------------------------------------
// Streaming request helper (FastAPI StreamingResponse & SSE)
// ---------------------------------------------------------------------------

export type StreamEvent = {
  event?: string;
  data: unknown;
};

export type StreamRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE" | "PUT";
  body?: unknown;
  auth?: boolean;
  baseUrl?: string;
  signal?: AbortSignal;
  onChunk?: (textDelta: string) => void;
  onEvent?: (event: StreamEvent) => void;
};

export type StreamResult<T = unknown> = {
  fullText: string;
  data?: T;
};

function extractTextDelta(parsed: unknown): string | null {
  if (typeof parsed === "string") return parsed;
  if (!parsed || typeof parsed !== "object") return null;
  const obj = parsed as Record<string, unknown>;

  // Don't extract delta if this is a complete message envelope (prevent duplication)
  if (
    ("message" in obj &&
      typeof obj.message === "object" &&
      obj.message !== null) ||
    ("success" in obj && "data" in obj)
  ) {
    return null;
  }

  // Direct string fields commonly used in streaming LLM responses
  if (typeof obj.text === "string") return obj.text;
  if (typeof obj.delta === "string") return obj.delta;
  if (typeof obj.token === "string") return obj.token;
  if (typeof obj.content === "string") return obj.content;
  if (typeof obj.chunk === "string") return obj.chunk;

  // OpenAI chat completion chunk style: { choices: [{ delta: { content: "..." } }] }
  if (Array.isArray(obj.choices) && obj.choices[0]) {
    const choice = obj.choices[0] as Record<string, unknown>;
    if (choice.delta && typeof choice.delta === "object") {
      const delta = choice.delta as Record<string, unknown>;
      if (typeof delta.content === "string") return delta.content;
    }
  }

  // LangGraph / LangChain style: { chunk: { content: "..." } }
  if (obj.chunk && typeof obj.chunk === "object") {
    const chunkObj = obj.chunk as Record<string, unknown>;
    if (typeof chunkObj.content === "string") return chunkObj.content;
    if (typeof chunkObj.text === "string") return chunkObj.text;
  }

  // Event wrapped: { event: "token", data: "..." } or { data: { chunk: ... } }
  if (obj.data) {
    if (typeof obj.data === "string") return obj.data;
    if (typeof obj.data === "object") {
      const nested = extractTextDelta(obj.data);
      if (nested !== null) return nested;
    }
  }

  return null;
}

export async function apiStreamRequest<T = unknown>(
  path: string,
  {
    method = "POST",
    body,
    auth = false,
    baseUrl,
    signal,
    onChunk,
    onEvent,
  }: StreamRequestOptions = {},
): Promise<StreamResult<T>> {
  const url = `${baseUrl ?? API_BASE_URL}${path}`;
  const headers = await buildHeaders(auth, {
    Accept: "text/event-stream, text/plain, application/json, */*",
    "Cache-Control": "no-cache",
    Pragma: "no-cache",
  });

  return new Promise<StreamResult<T>>((resolve, reject) => {
    let fullText = "";
    let extractedData: T | undefined = undefined;
    let buffer = "";
    let isSSE: boolean | null = null;

    const handleTextDelta = (delta: string) => {
      if (!delta) return;
      fullText += delta;
      onChunk?.(delta);
    };

    const inspectForEnvelope = (parsed: unknown) => {
      if (parsed && typeof parsed === "object") {
        const obj = parsed as Record<string, unknown>;
        if ("data" in obj && obj.data && typeof obj.data === "object") {
          extractedData = obj.data as T;
        } else if (
          "message" in obj &&
          obj.message &&
          typeof obj.message === "object"
        ) {
          extractedData = parsed as T;
        }
      }
    };

    const processChunk = (chunk: string) => {
      if (!chunk) return;

      if (isSSE === null) {
        const trimmedStart = chunk.trimStart();
        if (
          trimmedStart.startsWith("data:") ||
          trimmedStart.startsWith("event:")
        ) {
          isSSE = true;
        } else if (trimmedStart.startsWith("{")) {
          isSSE = false;
        } else {
          isSSE = false;
        }
      }

      if (!isSSE) {
        // Check if NDJSON
        if (
          chunk.includes("\n") &&
          buffer.length === 0 &&
          chunk.trimStart().startsWith("{")
        ) {
          buffer += chunk;
          const lines = buffer.split(/\r?\n/);
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            if (!trimmed) continue;
            try {
              const parsed = JSON.parse(trimmed);
              inspectForEnvelope(parsed);
              const delta = extractTextDelta(parsed);
              if (delta !== null) {
                handleTextDelta(delta);
              }
            } catch {
              handleTextDelta(line);
            }
          }
        } else {
          // Raw text stream chunk
          handleTextDelta(chunk);
        }
        return;
      }

      // Server-Sent Events (SSE) processing
      buffer += chunk;
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? "";

      let currentEvent: string | undefined = undefined;

      for (const line of lines) {
        if (line.startsWith("event:")) {
          currentEvent = line.slice(6).trim();
          continue;
        }
        if (line.startsWith("data:")) {
          let payload = line.slice(5);
          if (payload.startsWith(" ")) {
            payload = payload.slice(1);
          }
          if (payload === "[DONE]") {
            continue;
          }

          try {
            const parsed = JSON.parse(payload);
            onEvent?.({ event: currentEvent, data: parsed });
            inspectForEnvelope(parsed);

            const delta = extractTextDelta(parsed);
            if (delta !== null) {
              handleTextDelta(delta);
            }
          } catch {
            // Payload is plain text token
            onEvent?.({ event: currentEvent, data: payload });
            handleTextDelta(payload);
          }
          currentEvent = undefined;
        }
      }
    };

    const flushBuffer = () => {
      if (buffer.trim()) {
        if (isSSE) {
          if (buffer.startsWith("data:")) {
            let payload = buffer.slice(5);
            if (payload.startsWith(" ")) payload = payload.slice(1);
            if (payload !== "[DONE]") {
              try {
                const parsed = JSON.parse(payload);
                inspectForEnvelope(parsed);
                const delta = extractTextDelta(parsed);
                if (delta !== null) handleTextDelta(delta);
              } catch {
                handleTextDelta(payload);
              }
            }
          }
        } else {
          try {
            const parsed = JSON.parse(buffer);
            inspectForEnvelope(parsed);
            const delta = extractTextDelta(parsed);
            if (delta !== null && !fullText) {
              handleTextDelta(delta);
            }
          } catch {
            if (!fullText) {
              handleTextDelta(buffer);
            }
          }
        }
      }
    };

    if (typeof XMLHttpRequest !== "undefined") {
      const xhr = new XMLHttpRequest();
      xhr.open(method, url, true);

      for (const [key, val] of Object.entries(headers)) {
        xhr.setRequestHeader(key, val);
      }

      let lastIndex = 0;

      const onUpdate = () => {
        if (xhr.readyState === 3 || xhr.readyState === 4) {
          const currentText = xhr.responseText || "";
          if (currentText.length > lastIndex) {
            const chunk = currentText.slice(lastIndex);
            lastIndex = currentText.length;
            processChunk(chunk);
          }
        }
      };

      // In React Native, defining onprogress and onreadystatechange activates incremental network events
      xhr.onprogress = onUpdate;
      xhr.onreadystatechange = onUpdate;

      xhr.onload = () => {
        onUpdate();
        flushBuffer();
        if (xhr.status >= 200 && xhr.status < 300) {
          if (extractedData) {
            const dataObj = extractedData as Record<string, any>;
            if (dataObj.message && typeof dataObj.message === "object") {
              if (!dataObj.message.text && fullText) {
                dataObj.message.text = fullText;
              }
            }
          }
          resolve({
            fullText,
            data: extractedData,
          });
        } else {
          let errorBody: unknown;
          try {
            errorBody = JSON.parse(xhr.responseText);
          } catch {
            errorBody = xhr.responseText;
          }
          reject(
            new ApiError(
              xhr.status,
              `API ${method} ${path} failed: ${xhr.status}`,
              errorBody,
            ),
          );
        }
      };

      xhr.onerror = () => {
        reject(
          new ApiError(xhr.status || 0, `Network error on ${method} ${path}`),
        );
      };

      xhr.ontimeout = () => {
        reject(new ApiError(408, `Request timed out on ${method} ${path}`));
      };

      if (signal) {
        if (signal.aborted) {
          xhr.abort();
          reject(new Error("The operation was aborted."));
          return;
        }
        signal.addEventListener("abort", () => {
          xhr.abort();
          reject(new Error("The operation was aborted."));
        });
      }

      xhr.send(body !== undefined ? JSON.stringify(body) : undefined);
    } else {
      // Fallback for environments without XMLHttpRequest
      fetch(url, {
        method,
        headers,
        body: body !== undefined ? JSON.stringify(body) : undefined,
        signal,
      })
        .then(async (response) => {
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

          if (response.body && typeof response.body.getReader === "function") {
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              const textChunk =
                typeof value === "string"
                  ? value
                  : decoder.decode(value, { stream: true });
              processChunk(textChunk);
            }
          } else {
            const text = await response.text();
            processChunk(text);
          }

          flushBuffer();
          resolve({ fullText, data: extractedData });
        })
        .catch(reject);
    }
  });
}
