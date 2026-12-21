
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

export async function apiGet<T>(
  path: string,
  signal?: AbortSignal,
): Promise<ApiResponse<T>> {
  const response = await fetch(path, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
    signal,
  });

  const payload: unknown = await response.json();

  if (!response.ok) {
    const error = payload as ApiError;
    throw new ApiRequestError(error);
  }

  return payload as ApiResponse<T>;
}
