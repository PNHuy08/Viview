export interface ApiResponse<T> {
  success: boolean;
  status: number;
  code: string;
  message: string;
  requestId: string;
  timestamp: string;
  data: T;
  errors: unknown | null;
}

export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code?: string;
  readonly errors?: unknown;

  constructor(message: string, status: number, code?: string, errors?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}
