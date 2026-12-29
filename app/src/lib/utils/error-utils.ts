export enum ErrorType {
  API = "api",
  NETWORK = "network",
  PERMISSION = "permission",
}

/** Logs a failure to the console in development builds only. */
export function logError(
  type: ErrorType,
  message: string,
  originalError?: unknown,
  context?: string
): void {
  if (__DEV__) {
    console.error(`[${type.toUpperCase()}] ${message}`, { context, originalError });
  }
}
