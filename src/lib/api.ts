export interface FieldError {
  field: string;
  message: string;
}

export class ApiError extends Error {
  public readonly status: number;
  public readonly errors?: FieldError[];

  constructor(status: number, message: string, errors?: FieldError[]) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export interface ApiSuccess<T, M = undefined> {
  success: true;
  statusCode: number;
  message: string;
  data: T;
  meta?: M;
}

const NO_REFRESH_PATHS = ["/api/auth/login", "/api/auth/register", "/api/auth/google", "/api/auth/refresh"];

// Single-flight refresh promise so concurrent 401 responses share one POST /api/auth/refresh call
let refreshInFlight: Promise<boolean> | null = null;

async function trySilentRefresh(): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch("/api/auth/refresh", {
      method: "POST",
      credentials: "include",
    })
      .then((r) => r.ok)
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

/**
 * Browser-side API helper going through the first-party Next.js /api/* proxy.
 * Automatically attempts a single silent refresh via /api/auth/refresh when an access token expires (401).
 */
export async function apiFetch<T, M = undefined>(
  path: string,
  init: RequestInit = {},
  allowRetry = true,
): Promise<ApiSuccess<T, M>> {
  const url = path.startsWith("/") ? path : `/api/${path}`;
  const res = await fetch(url, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init.headers ?? {}),
    },
  });

  if (res.status === 401 && allowRetry && !NO_REFRESH_PATHS.includes(url)) {
    const refreshed = await trySilentRefresh();
    if (refreshed) {
      return apiFetch<T, M>(path, init, false);
    }
  }

  const body = await res.json().catch(() => null);

  if (!res.ok) {
    throw new ApiError(
      res.status,
      body?.message || "Something went wrong. Please try again.",
      body?.errors,
    );
  }

  return body as ApiSuccess<T, M>;
}
