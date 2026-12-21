
export interface ApiMetadata {
  requestId: string;
  timestamp: string;
}

export interface ApiResponse<T> {
  data: T;
  meta: ApiMetadata;
}

export interface ApiError {
  code: string;
  message: string;
  status: number;
  path: string;
  requestId: string;
  timestamp: string;
}

export class ApiRequestError extends Error {
  readonly status: number;
  readonly code: string;
  readonly requestId: string;

  constructor(error: ApiError) {
    super(error.message);
    this.name = "ApiRequestError";
    this.status = error.status;
    this.code = error.code;
    this.requestId = error.requestId;
  }
}

async function request<T>(
  path: string,
  init: RequestInit,
): Promise<ApiResponse<T>> {
  const response = await fetch(path, {
    ...init,
    headers: {
      Accept: "application/json",
      ...init.headers,
    },
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = payload as ApiError;
    throw new ApiRequestError(error);
  }

  return payload as ApiResponse<T>;
}

export function apiGet<T>(
  path: string,
  signal?: AbortSignal,
): Promise<ApiResponse<T>> {
  return request<T>(path, {
    method: "GET",
    signal,
  });
}

export function apiPost<T>(
  path: string,
  body?: unknown,
): Promise<ApiResponse<T>> {
  return request<T>(path, {
    method: "POST",
    headers: body === undefined
      ? {}
      : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}

export function apiPatch<T>(
  path: string,
  body: unknown,
): Promise<ApiResponse<T>> {
  return request<T>(path, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
}
