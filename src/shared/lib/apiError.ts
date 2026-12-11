/**
 * Reads errors returned by RTK Query. The backend answers every error as
 * {"error": "...", "violations": {"field": ["message"]}}.
 */
export type ApiError = {
  status?: number | string;
  message?: string;
  violations: Record<string, string[]>;
};

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

export function parseApiError(error: unknown): ApiError | undefined {
  if (!isObject(error)) {
    return undefined;
  }

  const status =
    typeof error.status === 'number' || typeof error.status === 'string' ? error.status : undefined;
  const data = isObject(error.data) ? error.data : {};
  const message = typeof data.error === 'string' ? data.error : undefined;
  const violations: Record<string, string[]> = {};

  if (isObject(data.violations)) {
    for (const [field, messages] of Object.entries(data.violations)) {
      if (Array.isArray(messages)) {
        violations[field] = messages.filter((m): m is string => typeof m === 'string');
      }
    }
  }

  return {status, message, violations};
}

/** The first message the backend gave for one field, if any. */
export function fieldError(error: unknown, field: string): string | undefined {
  return parseApiError(error)?.violations[field]?.[0];
}

export function hasStatus(error: unknown, status: number): boolean {
  return parseApiError(error)?.status === status;
}
