/**
 * Central API configuration for the AdventureShare app.
 * EXPO_PUBLIC_* vars are inlined by Expo at bundle time; the localhost
 * fallback keeps local development working when no .env is present.
 */
export const API_BASE_URL: string =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:3000';

/**
 * Small fetch wrapper that parses JSON, surfaces backend error messages and
 * keeps every service/hook consistent.
 */
export async function apiFetch<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload: any = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.message || payload?.error || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}
