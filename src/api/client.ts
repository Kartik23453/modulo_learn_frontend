const BASE_URL = import.meta.env.VITE_API_URL ?? "https://modulo-learn-backend-render.onrender.com/api";

export interface ApiError {
  error: string;
}

export async function request<T>(
  path: string,
  init: RequestInit = {},
  token?: string,
): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  });

  const ct = res.headers.get("content-type") ?? "";
  const body = ct.includes("application/json") ? await res.json() : await res.text();

  if (!res.ok) {
    const message = typeof body === "object" ? (body as ApiError).error : body;
    throw new Error(message || `Request failed: ${res.status}`);
  }

  return body as T;
}
