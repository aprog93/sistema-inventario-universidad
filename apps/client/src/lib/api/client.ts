import type { ApiErrorPayload } from './types';
import { clearStoredAuth, getStoredSession, setStoredSession } from '@/lib/auth/storage';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000/api/v1';
let refreshPromise: Promise<string | null> | null = null;

export class ApiError extends Error {
  status: number;
  payload?: ApiErrorPayload;

  constructor(message: string, status: number, payload?: ApiErrorPayload) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined | null>;
  skipAuth?: boolean;
  retryOnAuthError?: boolean;
}

function buildUrl(path: string, query?: RequestOptions['query']) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = new URL(`${API_URL}${normalizedPath}`);

  if (query) {
    Object.entries(query).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    });
  }

  return url.toString();
}

async function refreshAccessToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  if (!refreshPromise) {
    refreshPromise = (async () => {
      const session = getStoredSession();
      if (!session?.refresh_token) return null;

      const response = await fetch(buildUrl('/auth/refresh'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: session.refresh_token }),
        cache: 'no-store',
      });

      if (!response.ok) {
        clearStoredAuth();
        return null;
      }

      const nextSession = await response.json();
      setStoredSession(nextSession);
      return nextSession.access_token as string;
    })().finally(() => {
      refreshPromise = null;
    });
  }

  return refreshPromise;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { query, headers, body, skipAuth = false, retryOnAuthError = true, ...rest } = options;
  const serializedBody: BodyInit | undefined =
    body == null ? undefined : typeof body === 'string' || body instanceof FormData || body instanceof URLSearchParams || body instanceof Blob ? body : JSON.stringify(body);

  const session = !skipAuth ? getStoredSession() : null;
  const isFormData = typeof FormData !== 'undefined' && body instanceof FormData;
  const requestHeaders = new Headers(headers || undefined);

  if (!isFormData && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (session?.access_token && !requestHeaders.has('Authorization')) {
    requestHeaders.set('Authorization', `Bearer ${session.access_token}`);
  }

  const response = await fetch(buildUrl(path, query), {
    ...rest,
    headers: requestHeaders,
    body: serializedBody,
    cache: 'no-store',
  });

  if (response.status === 401 && !skipAuth && retryOnAuthError) {
    const refreshedAccessToken = await refreshAccessToken();
    if (refreshedAccessToken) {
      return apiRequest<T>(path, {
        ...options,
        retryOnAuthError: false,
      });
    }

    clearStoredAuth();
  }

  if (!response.ok) {
    let payload: ApiErrorPayload | undefined;

    try {
      payload = await response.json();
    } catch {
      payload = undefined;
    }

    const message = Array.isArray(payload?.message)
      ? payload?.message.join(', ')
      : payload?.message || payload?.error || 'Ocurrió un error al comunicarse con el servidor';

    throw new ApiError(message, response.status, payload);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return response.json() as Promise<T>;
}

export { API_URL };
